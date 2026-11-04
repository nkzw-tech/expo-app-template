import { Pressable, Text, View } from 'react-native';
import useViewerContext from '../user/useViewerContext.tsx';

export default function Login() {
  const { login } = useViewerContext();

  return (
    <View className="flex-1 items-center justify-center p-4">
      <Pressable accessibilityRole="button" onPress={login}>
        <Text className="px-6 py-3 text-lg">
          <fbt desc="Login button">Login</fbt>
        </Text>
      </Pressable>
    </View>
  );
}
