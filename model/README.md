# 🏭 TSP AI Agent - Assistant Conversationnel pour le Pilotage Industriel

> **Hackathon Industriel & Agentic AI**  
> Assistant IA conversationnel pour la production de Triple Super Phosphate (TSP) - OCP Safi

---

## 📋 Table des Matières

1. [Vue d'ensemble](#-vue-densemble)
2. [Architecture du Projet](#-architecture-du-projet)
3. [Installation](#-installation)
4. [Pipeline de Traitement](#-pipeline-de-traitement)
5. [Système d'Intentions](#-système-dintentions)
6. [Modes de Traitement](#-modes-de-traitement)
7. [Base de Connaissances](#-base-de-connaissances)
8. [Utilisation](#-utilisation)
9. [Ce qui reste à faire](#-ce-qui-reste-à-faire)

---

## 🎯 Vue d'ensemble

Ce projet crée un **agent IA conversationnel** pour les opérateurs de l'usine TSP (Triple Super Phosphate) de OCP Safi. L'agent peut:

- 📊 **Interroger les données process** en temps réel (températures, pressions, débits)
- 📚 **Consulter la documentation technique** via RAG (procédures, articles, manuels)
- 🔧 **Diagnostiquer les problèmes** et proposer des solutions
- 🛡️ **Informer sur la sécurité** et les risques industriels
- 📈 **Générer des visualisations** et diagrammes de processus

### Exemple d'interaction

```
👷 Opérateur: "La température de la cuve est à 108°C, que dois-je faire?"

🤖 Agent: [Intent: troubleshooting]
   
   "La température dépasse le seuil optimal (100-105°C). 
   
   📋 Actions recommandées:
   1. Réduire le débit de vapeur via la vanne de régulation
   2. Vérifier la densité de l'acide phosphorique
   
   ⚠️ Si T > 105°C: mauvais écoulement de la bouillie → mauvaise granulation
   
   📚 Source: MC - Atelier TSP, tsp_improvement_kb"
```

---

## 📁 Architecture du Projet

```
model rag/
│
├── 📂 core/                      # Modules Python principaux
│   ├── __init__.py
│   ├── config.py                 # Configuration (intents, prompts, sensors)
│   ├── embeddings.py             # ChromaDB & embeddings
│   ├── handlers.py               # Gestionnaires par type d'intention
│   ├── intent.py                 # Classification d'intentions LLM
│   └── llm.py                    # Interface Ollama
│
├── 📂 config/                    # Fichiers de configuration
│   ├── processing_mode.json      # Mode local/distribué + workers
│   └── sensors.json              # Configuration des capteurs
│
├── 📂 notebooks/                 # Notebooks Jupyter (Pipeline)
│   ├── pdf_processor.ipynb       # Phase 1: Extraction PDF → Markdown
│   ├── semantic_chunker.ipynb    # Phase 2: Chunking sémantique → JSON
│   └── rag_demo.ipynb            # Phase 3: Demo RAG + Chat
│
├── 📂 raw_pdfs/                  # PDFs sources à traiter
├── 📂 extracted_docs/            # Markdown extrait des PDFs
├── 📂 chunked_docs/              # Documents découpés
│   ├── json/                     # Chunks JSON (14 fichiers)
│   └── readable/                 # Version lisible
│
├── 📂 chroma_db/                 # Base vectorielle ChromaDB
├── 📂 Doc_Tsp/                   # Documentation TSP source
├── 📂 Multi-computing/           # Scripts workers distribués
│
├── README.md                     # Ce fichier
├── requirements.txt              # Dépendances Python
└── check_db.py                   # Utilitaire vérification DB
```

---

## 🛠️ Installation

### Prérequis

- Python 3.10+
- [Ollama](https://ollama.ai/) installé localement
- 8GB+ RAM (pour les modèles LLM)

### 1. Cloner et configurer l'environnement

```bash
cd "/home/li/Desktop/model rag"

# Créer l'environnement virtuel
python3 -m venv venv
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt
```

### 2. Installer les modèles Ollama

```bash
# Modèle de vision pour extraction de documents
ollama pull qwen2.5vl:7b

# Modèle d'embeddings pour RAG
ollama pull nomic-embed-text

# Modèle LLM pour le chat et chunking
ollama pull qwen2.5:7b
```

---

## 🔄 Pipeline de Traitement

Le pipeline se compose de 3 phases exécutées via les notebooks:

### Phase 1: Extraction PDF → Markdown
**Notebook:** `notebooks/pdf_processor.ipynb`

- Convertit les PDFs en images (PyMuPDF)
- Utilise le modèle vision (qwen2.5vl:7b) pour extraire le texte
- Supporte le mode **local** ou **distribué** (multi-workers)
- Sortie: `extracted_docs/{nom_pdf}/page_XXX.md`

### Phase 2: Chunking Sémantique → JSON
**Notebook:** `notebooks/semantic_chunker.ipynb`

- Fusionne les pages markdown
- Découpe en chunks sémantiques (par topic)
- Mode **local**: chunking basé sur règles (structure markdown)
- Mode **distribué**: chunking LLM (qwen2.5:7b)
- Sortie: `chunked_docs/json/{source}.json`

### Phase 3: RAG & Chat
**Notebook:** `notebooks/rag_demo.ipynb`

- Charge les chunks JSON dans ChromaDB avec embeddings
- Classification d'intention (10 catégories)
- Routage vers le handler approprié
- Génération de réponse RAG

---

## 🎯 Système d'Intentions

Le système classifie les requêtes utilisateur en **10 catégories**:

| Intent | Description | Handler |
|--------|-------------|---------|
| `process` | Production TSP (réaction, granulation, séchage) | RAG |
| `quality` | Qualité (P2O5, impuretés, spécifications AFCOME) | RAG |
| `safety` | Sécurité, risques, substances dangereuses | RAG |
| `sensors` | Capteurs, instruments, calibration | RAG |
| `automation` | Asservissements, bypass, SIS, DCS, régulation | RAG |
| `troubleshooting` | Diagnostic de problèmes, solutions | RAG |
| `calculation` | Calculs mathématiques, conversions | LLM direct |
| `data_viz` | Graphiques, visualisations de données | Plotly |
| `process_flow` | Diagrammes de processus (Mermaid) | Static |
| `general` | Conversation générale, salutations | LLM direct |

### Exemples de classification

```
"Qu'est-ce que le TSP?"                    → process
"Pourquoi le P2O5 SE+SC est bas?"          → quality
"Quels sont les risques dans l'atelier?"   → safety
"Comment calibrer un capteur?"             → sensors
"Qu'est-ce qu'un bypass de sécurité?"      → automation
"La température est trop haute, que faire?" → troubleshooting
"Convertis 500 kg/h en tonnes/jour"        → calculation
"Montre le graphique de température"       → data_viz
"Dessine le diagramme du process"          → process_flow
"Bonjour"                                  → general
```

---

## ⚙️ Modes de Traitement

Le système supporte deux modes configurables dans `config/processing_mode.json`:

### Mode Local (`"mode": "local"`)
- Traitement sur une seule machine
- Utilise Ollama local (localhost:11434)
- Chunking basé sur règles (sans LLM pour économiser les ressources)
- Idéal pour développement et tests

### Mode Distribué (`"mode": "distributed"`)
- Traitement parallèle sur plusieurs workers
- Workers configurés avec IP/port
- Chunking LLM (meilleure qualité)
- Idéal pour traitement de gros volumes

```json
{
  "mode": "local",
  "distributed": {
    "workers": [
      {"name": "worker1", "ip": "10.42.0.195", "port": 5001}
    ]
  },
  "local": {
    "ollama_url": "http://localhost:11434",
    "vision_model": "qwen2.5vl:7b",
    "chunk_model": "qwen2.5:7b"
  }
}
```

---

## 📚 Base de Connaissances

### Documents indexés (14 sources)

| Source | Contenu |
|--------|---------|
| `MC - Atelier TSP.json` | Étude de risques, procédé TSP complet |
| `FP_Formation_Maitrise_des_capteurs.json` | Standard OCP capteurs |
| `FP_Formation_Gestion_asservissements_bypass.json` | Asservissements, bypass, SIS |
| `Rapport_analyse_qualite_TSP_Maroc_Chimie.json` | Qualité, impuretés, réactions |
| `tsp_improvement_kb.json` | Paramètres opératoires optimaux |
| `Fertilizer Manual.json` | Manuel général engrais |
| `article_TSP_Chaouqi.json` | Article technique TSP |
| ... | Et 7 autres documents |

### Capteurs configurés

Définis dans `config/sensors.json` et `core/config.py`:

| Capteur | Unité | Min | Target | Max |
|---------|-------|-----|--------|-----|
| Température réacteur | °C | 100 | 104 | 110 |
| Température bouillie | °C | 75 | 80 | 85 |
| Pression vapeur | bar | 5 | 6 | 7 |
| Débit acide | m³/h | 35 | 38 | 42 |
| Débit phosphate | t/h | 25 | 30 | 35 |

---

## 🚀 Utilisation

### 1. Exécuter le pipeline complet

```bash
# Activer l'environnement
source venv/bin/activate

# Ouvrir Jupyter
jupyter notebook notebooks/
```

Exécuter dans l'ordre:
1. `pdf_processor.ipynb` - Extraction des PDFs
2. `semantic_chunker.ipynb` - Création des chunks
3. `rag_demo.ipynb` - Test du chat RAG

### 2. Utiliser le chat

Dans `rag_demo.ipynb`, après avoir exécuté les cellules de setup:

```python
# Poser une question
response = chat("Quelle est la température optimale du réacteur TSP?")

# Autres exemples
response = chat("Quels sont les risques liés à l'acide phosphorique?")
response = chat("Comment fonctionne un asservissement SIS?")
response = chat("Montre le diagramme du processus TSP")
```

---

## 📝 Ce qui reste à faire

### ✅ Complété
- [x] Pipeline extraction PDF (local + distribué)
- [x] Chunking sémantique (local règles + distribué LLM)
- [x] Base ChromaDB avec embeddings
- [x] Système d'intentions (10 catégories)
- [x] Handlers par type d'intention
- [x] Configuration mode local/distribué
- [x] Documentation mise à jour

### 🔄 En cours
- [ ] Tests complets des intentions
- [ ] Validation du RAG sur toutes les sources

### 📋 À faire
- [ ] **Interface Streamlit** - UI web pour le chat
- [ ] **Connexion données temps réel** - Remplacement des données simulées
- [ ] **Historique de conversation** - Mémoire contextuelle
- [ ] **Alertes automatiques** - Notifications sur seuils
- [ ] **Export rapports** - Génération PDF des analyses
- [ ] **Multi-langue** - Support anglais/français
- [ ] **Tests unitaires** - Couverture du code
- [ ] **Docker** - Conteneurisation du système
- [ ] **API REST** - Endpoint pour intégration externe

### 🎯 Priorité haute
1. **Interface Streamlit** - Pour démo utilisateur
2. **Connexion OPC/API** - Données capteurs réels
3. **Amélioration prompts** - Fine-tuning des réponses

---

## 📊 Technologies utilisées

| Composant | Technologie |
|-----------|-------------|
| LLM | Ollama (qwen2.5:7b, qwen2.5vl:7b) |
| Embeddings | nomic-embed-text |
| Vector DB | ChromaDB |
| PDF Processing | PyMuPDF |
| Visualisation | Plotly |
| Interface | Jupyter Notebooks (→ Streamlit) |
| Diagrammes | Mermaid |

---

## 👥 Équipe

Projet développé dans le cadre du Hackathon Industriel & Agentic AI pour OCP Safi.

---

## 📄 Licence

Projet interne OCP - Tous droits réservés.
