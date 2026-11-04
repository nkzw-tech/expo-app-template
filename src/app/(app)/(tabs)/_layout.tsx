import AntDesign from '@expo/vector-icons/AntDesign';
import { Tabs } from 'expo-router';
import { fbs, useLocaleContext } from 'fbtee';
import { useTransition } from 'react';
import { Pressable, Text, View } from 'react-native';
import colors from '../../../ui/colors.ts';

export default function TabLayout() {
  const [, startTransition] = useTransition();
  const { locale, setLocale } = useLocaleContext();

  return (
    <Tabs
      screenOptions={{
        sceneStyle: {
          backgroundColor: colors.background,
        },
        tabBarActiveTintColor: colors.accent,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          headerRight: () => (
            <Pressable
              className="mr-2 rounded px-4 py-0"
              onPress={() =>
                startTransition(() => setLocale(locale === 'ja-JP' ? 'en-US' : 'ja-JP'))
              }
            >
              {({ pressed }) => (
                <View
                  style={{
                    opacity: pressed ? 0.5 : 1,
                  }}
                >
                  <Text>{locale.split('-')[0]}</Text>
                </View>
              )}
            </Pressable>
          ),
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <AntDesign color={focused ? colors.accent : colors.text} name="ie" size={24} />
          ),
          title: String(fbs('Home', 'Home tab title')),
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <AntDesign color={focused ? colors.accent : colors.text} name="printer" size={24} />
          ),
          title: String(fbs('Two', 'Two tab title')),
        }}
      />
      <Tabs.Screen
        name="fate"
        options={{
          tabBarIcon: ({ focused }) => (
            <AntDesign color={focused ? colors.accent : colors.text} name="database" size={24} />
          ),
          title: 'Fate',
        }}
      />
    </Tabs>
  );
}
