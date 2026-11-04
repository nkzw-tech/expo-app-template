import { Link } from 'expo-router';
import { fbs } from 'fbtee';
import { useEffect, useState, useTransition } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { FateClient, useListView, useView, view, type ViewRef } from 'react-fate';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { createFateClient, type Post } from '../../../fate/client.generated.ts';

const endpoint =
  process.env.EXPO_PUBLIC_FATE_URL ||
  (Platform.OS === 'android' ? 'http://10.0.2.2:9020/fate' : 'http://127.0.0.1:9020/fate');

const postView = view<Post>()({ content: true, id: true, title: true });
const postList = {
  args: { first: 5 },
  items: { node: postView },
  pagination: { hasNext: true },
} as const;
const request = { posts: { list: postList } };
const loadPosts = (client: ReturnType<typeof createFateClient>) => client.request(request);
type Posts = Awaited<ReturnType<typeof loadPosts>>['posts'];

function FateIntro() {
  return (
    <View className="gap-3 rounded-lg border border-border p-4">
      <Text accessibilityRole="header" className="text-lg font-semibold">
        <fbt desc="Fate demo introduction title">Optional Fate demo</fbt>
      </Text>
      <Text>
        <fbt desc="How to start the Fate example server">
          Set up the example, then run <fbt:param name="command">{'vp run dev'}</fbt:param> in the
          Fate repository to load posts here.
        </fbt>
      </Text>
      <View className="flex-row flex-wrap gap-4">
        <Link className="text-accent underline" href="https://fate.technology/">
          fate.technology
        </Link>
        <Link
          className="text-accent underline"
          href="https://github.com/nkzw-tech/fate/blob/main/CONTRIBUTING.md#initial-setup"
        >
          <fbt desc="Link to the Fate example setup instructions">Set up the example</fbt>
        </Link>
      </View>
    </View>
  );
}

function PostCard({ post }: { post: ViewRef<'Post'> }) {
  const { content, title } = useView(postView, post);

  return (
    <View className="gap-2 rounded-lg border border-border p-4">
      <Text accessibilityRole="header" className="text-lg font-semibold">
        {title}
      </Text>
      <Text>{content}</Text>
    </View>
  );
}

function PostFeed({ posts }: { posts: Posts }) {
  const [items, loadNext] = useListView(postList, posts);
  const [isLoading, startTransition] = useTransition();
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);

  return (
    <FlatList
      className="flex-1"
      contentContainerClassName="gap-4 p-4"
      data={items}
      keyExtractor={({ node }) => String(node.id)}
      ListEmptyComponent={
        <Text className="text-center">
          <fbt desc="Empty Fate example feed">No posts yet.</fbt>
        </Text>
      }
      ListFooterComponent={
        loadNext ? (
          <View className="gap-2">
            {loadMoreFailed && (
              <Text accessibilityRole="alert" className="text-center">
                <fbt desc="Fate demo failed to fetch posts">Could not load posts.</fbt>
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              className="items-center rounded-lg border border-border p-3"
              disabled={isLoading}
              onPress={() => {
                setLoadMoreFailed(false);
                startTransition(async () => {
                  try {
                    await loadNext();
                  } catch {
                    setLoadMoreFailed(true);
                  }
                });
              }}
            >
              {isLoading ? (
                <ActivityIndicator
                  accessibilityLabel={String(fbs('Loading posts', 'Fate feed loading'))}
                />
              ) : (
                <Text>
                  <fbt desc="Fate feed pagination button">Load more posts</fbt>
                </Text>
              )}
            </Pressable>
          </View>
        ) : undefined
      }
      ListHeaderComponent={FateIntro}
      renderItem={({ item }) => <PostCard post={item.node} />}
    />
  );
}

function FateUnavailable({ retry }: { retry: () => void }) {
  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-4 p-4">
      <FateIntro />
      <View className="items-center gap-3">
        <Text accessibilityRole="alert" className="text-center">
          <fbt desc="Fate demo failed to fetch posts">Could not load posts.</fbt>
        </Text>
        <Pressable accessibilityRole="button" onPress={retry}>
          <Text className="p-3 text-accent">
            <fbt desc="Retry the Fate feed">Try again</fbt>
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function FateFeed() {
  const [client] = useState(() => createFateClient({ url: endpoint }));
  const [result, setResult] = useState<'loading' | 'error' | { posts: Posts }>('loading');

  // React Native reports render errors even when an error boundary catches them.
  // Handle request failures here so an unavailable server is an ordinary screen state.
  useEffect(() => {
    if (result !== 'loading') {
      return;
    }
    let active = true;
    void (async () => {
      try {
        const { posts } = await loadPosts(client);
        if (active) {
          setResult({ posts });
        }
      } catch {
        if (active) {
          setResult('error');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [client, result]);

  if (result === 'loading') {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator accessibilityLabel={String(fbs('Loading posts', 'Fate feed loading'))} />
      </View>
    );
  }

  if (result === 'error') {
    return <FateUnavailable retry={() => setResult('loading')} />;
  }

  return (
    <FateClient client={client}>
      <PostFeed posts={result.posts} />
    </FateClient>
  );
}

export default function FateScreen() {
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => <FateUnavailable retry={resetErrorBoundary} />}
    >
      <FateFeed />
    </ErrorBoundary>
  );
}
