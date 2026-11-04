import { VStack } from '@nkzw/stack';
import { Pressable, Text } from 'react-native';
import useViewerContext from '../../../user/useViewerContext.tsx';

export default function Two() {
  const { logout } = useViewerContext();

  return (
    <VStack flex1 padding={16}>
      <Pressable accessibilityRole="button" onPress={logout}>
        <Text>
          <fbt desc="Two header title">Logout</fbt>
        </Text>
      </Pressable>
    </VStack>
  );
}
