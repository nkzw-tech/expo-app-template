import '../../global.css';
import { VStack } from '@nkzw/stack';
import { getLocales } from 'expo-localization';
import { Stack } from 'expo-router';
import { createLocaleContext } from 'fbtee';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import catalogs from '../translations/catalogs.json' with { type: 'json' };
import useViewerContext, { ViewerContext } from '../user/useViewerContext.tsx';

const LocaleContext = createLocaleContext({
  availableLanguages: new Map([
    ['en-US', 'English'],
    ['ja-JP', '日本語 (Japanese)'],
  ] as const),
  // Static web pages and the first client render must use the same locale.
  clientLocales: Platform.OS === 'web' ? [] : getLocales().map(({ languageTag }) => languageTag),
  loadLocale: async () => ({}),
  translations: catalogs,
});

function RootNavigator() {
  const { isAuthenticated } = useViewerContext();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isAuthenticated}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ViewerContext>
      <LocaleContext>
        <GestureHandlerRootView>
          <VStack className="!basis-full" flex1>
            <RootNavigator />
          </VStack>
        </GestureHandlerRootView>
      </LocaleContext>
    </ViewerContext>
  );
}
