import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useMemo, useState } from 'react';
import { createMMKV } from 'react-native-mmkv';

type LocalSettingKey = 'localSettingExample';

type ViewerContext = Readonly<{
  user: Readonly<{
    id: string;
  }>;
}>;

const [ViewerContext, useViewerContext] = createContextHook(() => {
  const [viewerContext, setViewerContext] = useState<ViewerContext | null>(null);

  const user = viewerContext?.user;

  const storage = useMemo(
    () =>
      user?.id
        ? createMMKV({
            id: `$userData${user.id}$localSettings`,
          })
        : null,
    [user?.id],
  );

  const login = useCallback(() => {
    // Implement your login logic here.
    setViewerContext({
      user: { id: '4' },
    });
  }, []);

  const logout = useCallback(() => {
    // Implement your logout logic here.
    setViewerContext(null);
  }, []);

  const getLocalSetting = useCallback(
    (name: LocalSettingKey) => {
      return storage?.getString(name) || null;
    },
    [storage],
  );

  const setLocalSetting = useCallback(
    (name: LocalSettingKey, value: string | null) => {
      if (value == null) {
        storage?.remove(name);
      } else {
        storage?.set(name, value);
      }
    },
    [storage],
  );

  return {
    getLocalSetting,
    isAuthenticated: !!user,
    login,
    logout,
    setLocalSetting,
    user,
  };
});

export function useLocalSettings() {
  const { getLocalSetting, setLocalSetting } = useViewerContext();
  return [getLocalSetting, setLocalSetting] as const;
}

export { ViewerContext };
export default useViewerContext;
