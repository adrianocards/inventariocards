'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Info } from 'lucide-react';
import { AuthLayout } from '@/components/AuthLayout';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.802 9.998C34.925 6.646 29.844 4.5 24 4.5C13.438 4.5 4.5 13.438 4.5 24S13.438 43.5 24 43.5c10.012 0 18.225-7.794 19.831-17.653c.123-.969.189-1.978.189-3.013c0-1.684-.308-3.32-.819-4.751z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12.5 24 12.5c3.059 0 5.842 1.154 7.961 3.039l6.53-6.53C34.925 6.646 29.844 4.5 24 4.5C17.636 4.5 12.022 7.843 8.354 12.583l-2.048 2.108z" />
      <path fill="#4CAF50" d="M24 43.5c5.743 0 10.845-2.222 14.437-5.945l-6.53-6.53c-2.052 1.87-4.783 3.038-7.907 3.038c-5.029 0-9.42-3.14-11.233-7.584l-6.571 4.819C10.041 38.64 16.51 43.5 24 43.5z" />
      <path fill="#1976D2" d="M43.611 20.083H24v8h11.303c-.792 2.237-2.231 4.16-4.087 5.571l6.53 6.53c3.834-3.549 6.25-8.59 6.25-14.355c0-1.684-.308-3.32-.819-4.751z" />
    </svg>
  );

export default function LoginPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { loginWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [hostname, setHostname] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setHostname(window.location.hostname);
    }
  }, []);


  const formSchema = z.object({
    email: z.string().email(),
    password: z.string(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, values.email, values.password);
      // AuthProvider will handle redirection
    } catch (error: any) {
      toast({
        title: t('errorAlertTitle'),
        description: t((error.code as keyof ReturnType<typeof useLanguage>['translations']) || 'genericAuthError'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    await loginWithGoogle();
    setIsGoogleLoading(false);
  }

  return (
    <AuthLayout>
      <div className="w-full max-w-sm space-y-6">
        {hostname && (
            <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Ação Necessária para Login com Google</AlertTitle>
                <AlertDescription>
                    Para o login com Google funcionar, adicione o seguinte domínio aos 'Domínios autorizados' no seu Console do Firebase (Authentication &gt; Settings):
                    <pre className="mt-2 p-2 bg-muted rounded-md text-foreground text-xs overflow-x-auto">
                    {hostname}
                    </pre>
                </AlertDescription>
            </Alert>
        )}
        <Card>
            <CardHeader className="text-center">
            <CardTitle className="text-2xl">{t('loginTitle')}</CardTitle>
            <CardDescription>{t('loginDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>{t('emailLabel')}</FormLabel>
                        <FormControl>
                        <Input type="email" placeholder="seu@email.com" {...field} />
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
                        <div className="flex justify-between items-center">
                            <FormLabel>{t('passwordLabel')}</FormLabel>
                            <Link href="/forgot-password" passHref>
                            <span className="text-sm text-primary hover:underline cursor-pointer">
                                {t('forgotPasswordLink')}
                            </span>
                            </Link>
                        </div>
                        <FormControl>
                        <Input type="password" placeholder="********" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {t('loginButton')}
                </Button>
                </form>
            </Form>
            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                    OU
                </span>
                </div>
            </div>
            <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={isGoogleLoading}>
                {isGoogleLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <GoogleIcon />
                )}
                {t('loginWithGoogleButton')}
            </Button>
            <p className="mt-4 text-center text-sm text-muted-foreground">
                {t('dontHaveAccount')}{' '}
                <Link href="/register" className="text-primary hover:underline">
                {t('registerNowLink')}
                </Link>
            </p>
            </CardContent>
        </Card>
      </div>
    </AuthLayout>
  );
}
