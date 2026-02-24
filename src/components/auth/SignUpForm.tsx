"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useKilerContext } from "@/context/KilerContext"
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"

const trPhoneRegex = /^0\(5\d{2}\)\s\d{3}\s\d{2}\s\d{2}$/;

const formatTrPhoneNumber = (input: string) => {
  let digits = input.replace(/\D/g, "");

  if (digits.startsWith("90")) {
    digits = `0${digits.slice(2)}`;
  }
  if (!digits.startsWith("0")) {
    digits = `0${digits}`;
  }

  digits = digits.slice(0, 11);
  const p1 = digits.slice(0, 1);
  const p2 = digits.slice(1, 4);
  const p3 = digits.slice(4, 7);
  const p4 = digits.slice(7, 9);
  const p5 = digits.slice(9, 11);

  let formatted = p1;
  if (p2) formatted += `(${p2}`;
  if (p2.length === 3) formatted += ")";
  if (p3) formatted += ` ${p3}`;
  if (p4) formatted += ` ${p4}`;
  if (p5) formatted += ` ${p5}`;

  return formatted;
};

const formSchema = z.object({
  firstName: z.string().min(2, "İsim en az 2 karakter olmalıdır."),
  lastName: z.string().min(2, "Soyisim en az 2 karakter olmalıdır."),
  email: z.string().email("Geçersiz e-posta adresi."),
  phoneNumber: z.string().regex(trPhoneRegex, 'Telefon formatı: 0(5xx) xxx xx xx'),
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır."),
  confirmPassword: z.string().min(6, "Şifre tekrarı en az 6 karakter olmalıdır."),
  terms: z.boolean().refine((val) => val === true, {
    message: "Devam etmek için sözleşmeleri kabul etmelisiniz.",
  }),
}).refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "Şifreler eşleşmiyor.",
})

export function SignUpForm() {
  const { signUpWithEmail, signInWithGoogle, authLoading } = useKilerContext();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  })

  function onSubmit(values: z.infer<typeof formSchema>) {
    signUpWithEmail(values.email, values.password, values.firstName, values.lastName, values.phoneNumber)
  }

  return (
    <div className="p-4 pt-6 border border-primary/20 rounded-2xl bg-white/85 backdrop-blur-md mt-4 shadow-sm">
       <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex gap-4">
             <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>İsim</FormLabel>
                  <FormControl>
                    <Input placeholder="Ahmet" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Soyisim</FormLabel>
                  <FormControl>
                    <Input placeholder="Yılmaz" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-posta</FormLabel>
                <FormControl>
                  <Input placeholder="ahmet@posta.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefon Numarası</FormLabel>
                <FormControl>
                  <Input
                    placeholder="0(5xx) xxx xx xx"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={16}
                    {...field}
                    onChange={(e) => field.onChange(formatTrPhoneNumber(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Şifre</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input type={showPassword ? "text" : "password"} placeholder="••••••" className="pr-11" {...field} />
                      <button
                        type="button"
                        aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                        className="absolute inset-y-0 right-0 w-10 inline-flex items-center justify-center text-muted-foreground hover:text-foreground"
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Şifre (Tekrar)</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input type={showConfirmPassword ? "text" : "password"} placeholder="••••••" className="pr-11" {...field} />
                    <button
                      type="button"
                      aria-label={showConfirmPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                      className="absolute inset-y-0 right-0 w-10 inline-flex items-center justify-center text-muted-foreground hover:text-foreground"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  </FormControl>
                  <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="terms"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-xl p-4 border border-primary/20 bg-white/80">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel className="text-xs font-normal">
                    <Link href="/uyelik-sozlesmesi" target="_blank" className="underline hover:text-primary">Üyelik Sözleşmesini</Link> ve <Link href="/gizlilik-politikasi" target="_blank" className="underline hover:text-primary">Gizlilik Politikasını</Link> okudum, kabul ediyorum.
                  </FormLabel>
                  <FormMessage />
                </div>
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full font-bold h-11 rounded-xl bg-[#2f3b33] hover:bg-[#1f2823] text-[#f7f6f2]" disabled={!!authLoading}>
             {authLoading === 'email' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogIn className="w-4 h-4 mr-2" />}
            Hesap Oluştur
          </Button>
        </form>
      </Form>
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white/85 px-2 text-muted-foreground">
            veya
            </span>
        </div>
      </div>
       <Button variant="outline" className="w-full font-bold h-11 rounded-xl border-primary/25 bg-white/90 hover:bg-white" onClick={signInWithGoogle} disabled={!!authLoading}>
          {authLoading === 'google' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 
            <svg className="w-4 h-4 mr-2" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path>
              <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path>
              <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path>
              <path fill="#1976D2" d="M43.611 20.083H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C44.592 35.631 48 29.692 48 24c0-1.341-.138-2.65-.389-3.917z"></path>
            </svg>
          }
        Google ile Devam Et
      </Button>
    </div>
  )
}
