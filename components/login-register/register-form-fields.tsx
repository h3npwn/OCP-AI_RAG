import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, Lock, Mail, User, Loader2 } from "lucide-react"

interface RegisterFormData {
    name: string
    email: string
    password: string
    confirmPassword: string
}

interface RegisterFormFieldsProps {
    formData: RegisterFormData
    setFormData: (data: RegisterFormData) => void
    showPassword: boolean
    setShowPassword: (show: boolean) => void
    isLoading: boolean
    success: boolean
    onSubmit: (e: React.FormEvent) => void
}

export function RegisterFormFields({
    formData,
    setFormData,
    showPassword,
    setShowPassword,
    isLoading,
    success,
    onSubmit,
}: RegisterFormFieldsProps) {
    const isDisabled = isLoading || success

  return (
    <form onSubmit={onSubmit} className="space-y-4 sm:space-y-5">
      <div className="space-y-1.5 sm:space-y-2">
        <label htmlFor="name" className="block text-xs sm:text-sm font-medium text-gray-300">
          Full Name
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
            <User className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
          </div>
          <Input
            id="name"
            type="text"
            placeholder="NextAI"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="pl-10 sm:pl-12 h-10 sm:h-12 bg-zinc-900/50 border-white/10 text-white placeholder:text-gray-500 rounded-lg sm:rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm sm:text-base"
            disabled={isDisabled}
          />
        </div>
      </div>

      <div className="space-y-1.5 sm:space-y-2">
        <label htmlFor="email" className="block text-xs sm:text-sm font-medium text-gray-300">
          Email Address
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
            <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
          </div>
          <Input
            id="email"
            type="email"
            placeholder="next_ai2025@ocp.ma"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="pl-10 sm:pl-12 h-10 sm:h-12 bg-zinc-900/50 border-white/10 text-white placeholder:text-gray-500 rounded-lg sm:rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm sm:text-base"
            required
            disabled={isDisabled}
          />
        </div>
      </div>

      <div className="space-y-1.5 sm:space-y-2">
        <label htmlFor="password" className="block text-xs sm:text-sm font-medium text-gray-300">
          Password
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
            <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
          </div>
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="pl-10 sm:pl-12 pr-10 sm:pr-12 h-10 sm:h-12 bg-zinc-900/50 border-white/10 text-white placeholder:text-gray-500 rounded-lg sm:rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm sm:text-base"
            required
            disabled={isDisabled}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 sm:pr-4 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>
        </div>
      </div>

      <div className="space-y-1.5 sm:space-y-2">
        <label htmlFor="confirmPassword" className="block text-xs sm:text-sm font-medium text-gray-300">
          Confirm Password
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
            <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 group-focus-within:text-primary transition-colors" />
          </div>
          <Input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            className="pl-10 sm:pl-12 h-10 sm:h-12 bg-zinc-900/50 border-white/10 text-white placeholder:text-gray-500 rounded-lg sm:rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm sm:text-base"
            required
            disabled={isDisabled}
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={isDisabled}
        className="w-full h-10 sm:h-12 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base bg-primary hover:bg-primary/90 transition-all duration-300 disabled:opacity-50"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
            Creating account...
          </span>
        ) : (
          "Create account"
        )}
      </Button>
    </form>
  )
}
