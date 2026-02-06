import { useState } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from './queries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Terminal } from 'lucide-react';

export default function AuthScreen() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const saveProfile = useSaveCallerUserProfile();

  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  const handleLogin = async () => {
    setError('');
    try {
      await login();
    } catch (err: any) {
      if (err.message === 'User is already authenticated') {
        await clear();
        setTimeout(() => login(), 300);
      } else {
        setError(err.message || 'Login failed');
      }
    }
  };

  const handleCreateProfile = async () => {
    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }

    if (username.length < 3 || username.length > 20) {
      setError('Username must be between 3 and 20 characters');
      return;
    }

    setError('');
    try {
      await saveProfile.mutateAsync({ username: username.trim() });
    } catch (err: any) {
      setError(err.message || 'Failed to create profile');
    }
  };

  const handleLogout = async () => {
    await clear();
    setUsername('');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Background pattern */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'url(/assets/generated/hacker-bg.dim_1920x1080.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      <Card className="w-full max-w-md relative z-10 border-2 border-primary/20 shadow-2xl shadow-primary/10">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center mb-2">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/30">
              <img 
                src="/assets/generated/logo-mark.dim_512x512.png" 
                alt="Logo" 
                className="w-12 h-12"
              />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight">
            {showProfileSetup ? 'Create Username' : 'Hacker Chat'}
          </CardTitle>
          <CardDescription className="text-base">
            {showProfileSetup 
              ? 'Choose a unique username to get started'
              : 'Secure messaging for the digital underground'
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive" className="rounded-2xl">
              <Terminal className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {showProfileSetup ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateProfile()}
                  disabled={saveProfile.isPending}
                  className="rounded-2xl h-12"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleCreateProfile}
                  disabled={saveProfile.isPending}
                  className="flex-1 rounded-2xl h-12 text-base font-semibold"
                >
                  {saveProfile.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </Button>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="rounded-2xl h-12"
                >
                  Cancel
                </Button>
              </div>
            </>
          ) : (
            <Button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full rounded-2xl h-12 text-base font-semibold"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                'Connect Identity'
              )}
            </Button>
          )}

          <p className="text-xs text-center text-muted-foreground">
            Powered by Internet Computer
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
