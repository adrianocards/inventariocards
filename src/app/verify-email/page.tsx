'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { sendEmailVerification } from 'firebase/auth';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, MailCheck } from 'lucide-react';
import { AuthLayout } from '@/components/AuthLayout';

export default function VerifyEmailPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (!loading && user?.emailVerified) {
      router.push('/');
    }
  }, [user, loading, router]);

  const handleResendEmail = async () => {
    if (!user) {
        toast({
            title: t('errorAlertTitle'),
            description: t('notLoggedInError'),
            variant: 'destructive'
        });
        router.push('/login');
        return;
    }
    setIsResending(true);
    try {
      await sendEmailVerification(user);
      toast({
        title: t('addSuccessToastTitle'),
        description: t('verificationEmailResent'),
      });
    } catch (error: any) {
      toast({
        title: t('errorAlertTitle'),
        description: t((error.code as keyof ReturnType<typeof useLanguage>['translations']) || 'genericAuthError'),
        variant: 'destructive',
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthLayout>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/10 text-primary p-3 rounded-full w-fit">
            <MailCheck className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl mt-4">{t('verifyEmailTitle')}</CardTitle>
          <CardDescription>
            {t('verifyEmailDescription').replace('{email}', user?.email || 'seu e-mail')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
            <p className='text-sm text-muted-foreground'>
                {t('didNotReceiveEmail')}
            </p>
          <Button onClick={handleResendEmail} className="w-full" disabled={isResending}>
            {isResending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t('resendVerificationEmailButton')}
          </Button>
          <Button variant="outline" className="w-full" onClick={() => logout()}>
            {t('backToLoginLink')}
          </Button>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
