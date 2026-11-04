import '../../global.css';
import { VStack } from '@nkzw/stack';
import { getLocales } from 'expo-localization';
import { Slot } from 'expo-router';
import { createLocaleContext } from 'fbtee';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import catalogs from '../translations/catalogs.json' with { type: 'json' };
import { ViewerContext } from '../user/useViewerContext.tsx';

export const unstable_settings = {
  initialRouteName: '(app)',
};

const LocaleContext = createLocaleContext({
  availableLanguages: new Map([
    ['en-US', 'English'],
    ['ja-JP', '日本語 (Japanese)'],
  ] as const),
  clientLocales: getLocales().map(({ languageTag }) => languageTag),
  loadLocale: async (locale: string) => {
    if (locale === 'ja-JP') {
      return catalogs['ja-JP'];
    }
    return {};
  },
});

export default function RootLayout() {
  return (
    <LocaleContext>
      <ViewerContext>
        <GestureHandlerRootView>
          <VStack className="!basis-full" flex1>
            <Slot />
          </VStack>
        </GestureHandlerRootView>
      </ViewerContext>
    </LocaleContext>
  );
}
