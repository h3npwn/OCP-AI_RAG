"use client";

import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import {
  Message,
  MessageContent,
  MessageResponse,
  MessageActions,
  MessageAction,
  MessageAttachment,
  MessageAttachments,
} from '@/components/ai-elements/message';
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputBody,
  PromptInputHeader,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
  PromptInputSpeechButton,
} from '@/components/ai-elements/prompt-input';
import { Suggestion, Suggestions } from '@/components/ai-elements/suggestion';
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from '@/components/ai-elements/reasoning';
import { Loader } from '@/components/ai-elements/loader';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { useState, useRef, useCallback, useEffect } from 'react';
import { type UIMessage } from 'ai';
import {
  CopyIcon,
  SparklesIcon,
  CheckIcon,
  ThumbsUpIcon,
  ThumbsDownIcon,
  TrashIcon,
  PenIcon,
  StopCircleIcon,
  BotIcon,
} from 'lucide-react';
import { nanoid } from 'nanoid';

// Local model configuration
const MODEL_NAME = 'Local AI Assistant';

// Starter suggestions for empty state
const starterSuggestions = [
  "Explain quantum computing in simple terms",
  "Write a Python function to sort a list",
  "Help me plan a trip to Japan",
  "Create a healthy meal plan for the week",
  "Summarize the latest AI research trends",
  "Debug this code snippet for me",
];

const ModelsPage = () => {
  const [input, setInput] = useState('');
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [status, setStatus] = useState<'ready' | 'submitted'>('ready');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<UIMessage[]>([]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const buildConversationHistory = useCallback((history: UIMessage[]) => {
    return history.map((msg) => ({
      role: msg.role,
      content: msg.parts
        .map((part) => {
          if (part.type === 'text') {
            return part.text;
          }
          if (part.type === 'file') {
            return `[Attachment: ${part.name ?? part.filename ?? 'file'}]`;
          }
          return '';
        })
        .filter(Boolean)
        .join('\n'),
    }));
  }, []);

  const appendAssistantMessage = useCallback((text: string) => {
    const assistantMessage: UIMessage = {
      id: nanoid(),
      role: 'assistant',
      parts: [
        {
          type: 'text',
          text,
        },
      ],
    };
    setMessages((prev) => [...prev, assistantMessage]);
  }, []);

  const handleSubmit = useCallback(
    async (message: PromptInputMessage) => {
      const text = message.text?.trim() ?? '';
      // message.files is already FileUIPart[], no need to convert
      const attachments = message.files ?? [];

      if (!text && attachments.length === 0) {
        return;
      }

      const userMessage: UIMessage = {
        id: nanoid(),
        role: 'user',
        parts: [
          ...attachments,
          ...(text
            ? [
                {
                  type: 'text' as const,
                  text,
                },
              ]
            : []),
        ],
      };

      const conversation = [...messagesRef.current, userMessage];
      setMessages(conversation);
      setInput('');
      setErrorMessage(null);
      setStatus('submitted');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch('/api/model-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: text,
            history: buildConversationHistory(conversation),
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          const { error } = await response.json().catch(() => ({ error: response.statusText }));
          throw new Error(error || 'Unknown error from assistant.');
        }

        const data = await response.json();
        const sources = Array.isArray(data.sources) && data.sources.length > 0 ? `\n\nSources: ${data.sources.join(', ')}` : '';
        const assistantText =
          (typeof data.response === 'string' && data.response.trim().length > 0
            ? data.response
            : 'Je n’ai pas trouvé de réponse. Merci de reformuler.') + sources;
        appendAssistantMessage(assistantText);
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          appendAssistantMessage('⏹️ Réponse interrompue.');
        } else {
          console.error(error);
          setErrorMessage((error as Error).message || 'Une erreur est survenue.');
          appendAssistantMessage('❌ Impossible de contacter l’assistant pour le moment.');
        }
      } finally {
        setStatus('ready');
        abortControllerRef.current = null;
      }
    },
    [appendAssistantMessage, buildConversationHistory]
  );

  const handleSuggestionClick = useCallback((suggestion: string) => {
    setInput(suggestion);
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  }, []);

  const handleCopyMessage = useCallback(async (messageId: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedMessageId(messageId);
    setTimeout(() => setCopiedMessageId(null), 2000);
  }, []);

  const handleClearChat = useCallback(() => {
    setMessages([]);
    setErrorMessage(null);
  }, []);

  const handleStopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setStatus('ready');
    }
  }, []);

  const isGenerating = status === 'submitted';
  const promptStatus = isGenerating ? 'submitted' : 'ready';

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col h-full min-h-0 overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-2">
          <BotIcon className="size-5 text-primary" />
          <span className="font-medium">{MODEL_NAME}</span>
        </div>

        {messages.length > 0 && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleClearChat}
                  className="h-9 w-9"
                >
                  <TrashIcon className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Clear conversation</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>

      {/* Main chat area */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        <Conversation className="h-full flex-1">
          <ConversationContent className="px-4 py-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {messages.length === 0 ? (
              <ConversationEmptyState
                icon={<SparklesIcon className="size-12 text-primary" />}
                title="How can I help you today?"
                description="Start a conversation or try one of these suggestions"
              >
                <div className="flex flex-col items-center gap-6 w-full max-w-2xl mt-6">
                  <SparklesIcon className="size-12 text-primary" />
                  <div className="text-center space-y-2">
                    <h2 className="text-2xl font-semibold">How can I help you today?</h2>
                    <p className="text-muted-foreground">
                      Start a conversation with {MODEL_NAME} or try one of these suggestions
                    </p>
                  </div>
                  <div className="w-full mt-4">
                    <Suggestions className="justify-center flex-wrap gap-2">
                      {starterSuggestions.map((suggestion) => (
                        <Suggestion
                          key={suggestion}
                          suggestion={suggestion}
                          onClick={handleSuggestionClick}
                          className="text-sm"
                        />
                      ))}
                    </Suggestions>
                  </div>
                </div>
              </ConversationEmptyState>
            ) : (
              <>
                {messages.map((message, messageIndex) => (
                  <div key={message.id} className="space-y-4">
                    {/* User attachments */}
                    {message.role === 'user' && message.parts.filter((part) => part.type === 'file').length > 0 && (
                      <MessageAttachments className="justify-end">
                        {message.parts
                          .filter((part) => part.type === 'file')
                          .map((part, i) => (
                            <MessageAttachment
                              key={`${message.id}-attachment-${i}`}
                              data={part}
                            />
                          ))}
                      </MessageAttachments>
                    )}

                    {/* Message parts */}
                    {message.parts.map((part, partIndex) => {
                      switch (part.type) {
                        case 'text':
                          return (
                            <Message key={`${message.id}-${partIndex}`} from={message.role}>
                              <MessageContent>
                                <MessageResponse>{part.text}</MessageResponse>
                              </MessageContent>
                              
                              {/* Message actions - only for assistant messages */}
                              {message.role === 'assistant' && (
                                <MessageActions className="opacity-0 group-hover:opacity-100 transition-opacity">
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <MessageAction
                                          onClick={() => handleCopyMessage(message.id, part.text)}
                                          label="Copy"
                                        >
                                          {copiedMessageId === message.id ? (
                                            <CheckIcon className="size-3 text-green-500" />
                                          ) : (
                                            <CopyIcon className="size-3" />
                                          )}
                                        </MessageAction>
                                      </TooltipTrigger>
                                      <TooltipContent>Copy to clipboard</TooltipContent>
                                    </Tooltip>

                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <MessageAction label="Good response">
                                          <ThumbsUpIcon className="size-3" />
                                        </MessageAction>
                                      </TooltipTrigger>
                                      <TooltipContent>Good response</TooltipContent>
                                    </Tooltip>

                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <MessageAction label="Bad response">
                                          <ThumbsDownIcon className="size-3" />
                                        </MessageAction>
                                      </TooltipTrigger>
                                      <TooltipContent>Bad response</TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </MessageActions>
                              )}

                              {/* User message edit action */}
                              {message.role === 'user' && (
                                <MessageActions className="opacity-0 group-hover:opacity-100 transition-opacity">
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <MessageAction
                                          onClick={() => {
                                            setInput(part.text);
                                            textareaRef.current?.focus();
                                          }}
                                          label="Edit"
                                        >
                                          <PenIcon className="size-3" />
                                        </MessageAction>
                                      </TooltipTrigger>
                                      <TooltipContent>Edit message</TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </MessageActions>
                              )}
                            </Message>
                          );

                        case 'reasoning':
                          return (
                            <Reasoning
                              key={`${message.id}-${partIndex}`}
                              className="w-full max-w-[80%]"
                              isStreaming={
                                status === 'streaming' &&
                                partIndex === message.parts.length - 1 &&
                                message.id === messages.at(-1)?.id
                              }
                            >
                              <ReasoningTrigger />
                              <ReasoningContent>{part.text}</ReasoningContent>
                            </Reasoning>
                          );

                        default:
                          return null;
                      }
                    })}
                  </div>
                ))}

                {/* Loading state */}
                {isGenerating && (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Loader size={20} />
                    <span className="text-sm">{MODEL_NAME} is thinking...</span>
                  </div>
                )}
                {errorMessage && (
                  <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                    {errorMessage}
                  </div>
                )}
              </>
            )}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
      </div>

      {/* Input area */}
      <div className="shrink-0 px-4 pb-4 pt-2 bg-background mt-auto">
        {isGenerating && (
          <div className="flex justify-center mb-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleStopGeneration}
              className="gap-2"
            >
              <StopCircleIcon className="size-4" />
              Stop generating
            </Button>
          </div>
        )}

        <PromptInput
          onSubmit={handleSubmit}
          className="shadow-lg rounded-2xl border bg-background"
          globalDrop
          multiple
          accept="image/*,.pdf,.txt,.md,.csv,.json"
        >
          <PromptInputHeader>
            <PromptInputAttachments>
              {(attachment) => <PromptInputAttachment data={attachment} />}
            </PromptInputAttachments>
          </PromptInputHeader>
          
          <PromptInputBody>
            <PromptInputTextarea
              ref={textareaRef}
              onChange={(e) => setInput(e.target.value)}
              value={input}
              placeholder={`Message ${MODEL_NAME}...`}
              className="min-h-[60px] text-base"
            />
          </PromptInputBody>

          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputActionMenu>
                <PromptInputActionMenuTrigger />
                <PromptInputActionMenuContent>
                  <PromptInputActionAddAttachments label="Upload files" />
                </PromptInputActionMenuContent>
              </PromptInputActionMenu>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <PromptInputSpeechButton
                      textareaRef={textareaRef}
                      onTranscriptionChange={(text) => setInput(text)}
                    />
                  </TooltipTrigger>
                  <TooltipContent>Voice input</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </PromptInputTools>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground hidden sm:inline">
                {input.length > 0 && `${input.length} characters`}
              </span>
              <PromptInputSubmit
                disabled={!input.trim() || isGenerating}
                status={promptStatus}
              />
            </div>
          </PromptInputFooter>
        </PromptInput>

        <p className="text-xs text-center text-muted-foreground mt-3">
          {MODEL_NAME} can make mistakes. Consider checking important information.
        </p>
      </div>
    </div>
  );
};

export default ModelsPage;
