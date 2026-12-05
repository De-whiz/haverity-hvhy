import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Building2, Eye, EyeOff, UserRound, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { registerSchema } from "@/schemas";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/utils/cn";

export default function RegisterPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const registerUser = useAuthStore((state) => state.register);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      accountType: params.get("type") === "corporate" ? "corporate" : "individual",
      companyName: "",
      companyRegNumber: "",
      businessEmail: "",
      businessPhone: "",
      terms: false,
    },
  });

  const accountType = watch("accountType");
  const terms = watch("terms");

  async function onSubmit(values) {
    setServerError("");
    try {
      await registerUser(values);
      toast.success("Account created. Let's set up your first vehicle.");
      navigate("/onboarding", { replace: true });
    } catch (error) {
      setServerError(error.message);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Join Haverity HVHY and keep every vehicle document on track.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Account type">
          {[
            { key: "individual", icon: UserRound, title: "Individual", text: "Personal vehicles" },
            { key: "corporate", icon: Building2, title: "Corporate", text: "Company fleet" },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={accountType === option.key}
              onClick={() => setValue("accountType", option.key, { shouldValidate: true })}
              className={cn(
                "flex items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                accountType === option.key ? "border-accent bg-accent/5" : "border-border hover:border-primary/40"
              )}
            >
              <option.icon className={cn("mt-0.5 h-5 w-5", accountType === option.key ? "text-accent" : "text-muted-foreground")} />
              <span>
                <span className="block text-sm font-semibold text-navy">{option.title}</span>
                <span className="block text-xs text-muted-foreground">{option.text}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" error={errors.fullName?.message} required>
            <Input placeholder="Your full name" autoComplete="name" {...register("fullName")} aria-invalid={Boolean(errors.fullName)} />
          </Field>
          <Field label="Phone number" error={errors.phone?.message} required>
            <Input placeholder="+234…" autoComplete="tel" {...register("phone")} aria-invalid={Boolean(errors.phone)} />
          </Field>
        </div>

        <Field label="Email address" error={errors.email?.message} required>
          <Input type="email" placeholder="you@example.com" autoComplete="email" {...register("email")} aria-invalid={Boolean(errors.email)} />
        </Field>

        {accountType === "corporate" && (
          <div className="space-y-4 rounded-lg border border-accent/20 bg-accent/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">Company details</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Company name" error={errors.companyName?.message} required>
                <Input placeholder="Company name" {...register("companyName")} aria-invalid={Boolean(errors.companyName)} />
              </Field>
              <Field label="Company registration number" error={errors.companyRegNumber?.message} required>
                <Input placeholder="RC-1234567" {...register("companyRegNumber")} aria-invalid={Boolean(errors.companyRegNumber)} />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Business email" error={errors.businessEmail?.message} required>
                <Input type="email" placeholder="fleet@company.com" {...register("businessEmail")} aria-invalid={Boolean(errors.businessEmail)} />
              </Field>
              <Field label="Business phone" error={errors.businessPhone?.message} required>
                <Input placeholder="+234…" {...register("businessPhone")} aria-invalid={Boolean(errors.businessPhone)} />
              </Field>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" error={errors.password?.message} required>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a password"
                className="pr-10"
                {...register("password")}
                aria-invalid={Boolean(errors.password)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
          <Field label="Confirm password" error={errors.confirmPassword?.message} required>
            <Input type="password" autoComplete="new-password" placeholder="Re-enter password" {...register("confirmPassword")} aria-invalid={Boolean(errors.confirmPassword)} />
          </Field>
        </div>

        <div className="flex items-start gap-2.5">
          <Checkbox
            id="terms"
            checked={terms}
            onCheckedChange={(checked) => setValue("terms", checked === true, { shouldValidate: true })}
          />
          <Label htmlFor="terms" className="text-xs font-normal leading-relaxed text-muted-foreground">
            I accept the Haverity HVHY terms and conditions.
          </Label>
        </div>
        {errors.terms && <p className="text-xs text-destructive">{errors.terms.message}</p>}

        {serverError && (
          <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {serverError}
          </div>
        )}

        <Button type="submit" className="w-full" variant="accent" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : <>Create account <UserPlus className="h-4 w-4" /></>}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

function Field({ label, error, required, children }) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
