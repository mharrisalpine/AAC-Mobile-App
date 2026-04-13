import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';

const SignInModal = ({ open, onOpenChange }) => {
  const navigate = useNavigate();
  const { user, signIn, resetPassword, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      onOpenChange(false);
      navigate('/', { replace: true });
    }
  }, [navigate, onOpenChange, user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      if (forgotMode) {
        await resetPassword(email.trim());
        return;
      }

      const { error } = await signIn(email.trim(), password);
      if (!error) {
        onOpenChange(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const busy = loading || submitting;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[22rem] rounded-[1.75rem] border border-white/10 bg-[#151110] p-5 sm:p-6">
        <DialogHeader className="pr-8 text-left">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#d1ab3d]">
            Member access
          </p>
          <div className="mb-2 mt-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#d1ab3d]/12 text-[#d1ab3d]">
            {forgotMode ? <Mail className="h-6 w-6" /> : <LockKeyhole className="h-6 w-6" />}
          </div>
          <DialogTitle className="text-2xl text-white">
            {forgotMode ? 'Reset your password' : 'Sign in'}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-white/68">
            {forgotMode
              ? 'Enter your email and we will send you a reset link.'
              : 'Access the AAC member portal with the same profile, rescue, store, and settings structure as the WordPress web experience.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="sign-in-email" className="text-white">
              Email
            </Label>
            <Input
              id="sign-in-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-1 border-white/10 bg-white/[0.06] text-white"
            />
          </div>

          {!forgotMode ? (
            <div>
              <Label htmlFor="sign-in-password" className="text-white">
                Password
              </Label>
              <Input
                id="sign-in-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="mt-1 border-white/10 bg-white/[0.06] text-white"
              />
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setForgotMode((value) => !value)}
            className="text-sm font-medium text-[#d1ab3d] transition-colors hover:text-[#ab8623]"
          >
            {forgotMode ? 'Back to sign in' : 'Forgot your password?'}
          </button>

          <Button
            type="submit"
            disabled={busy}
            className="h-12 w-full rounded-full bg-[#d1ab3d] text-base text-black hover:bg-[#ab8623]"
          >
            {busy ? 'Please wait…' : forgotMode ? 'Send reset link' : 'Sign in'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SignInModal;
