import { useRoute, useRouter } from 'vue-router';

export function useQueryParam<T extends string>({ name, defaultValue }: { name: string; defaultValue: T }) {
  const route = useRoute();
  const router = useRouter();

  const queryValue = computed<T>({
    get() {
      const raw = route.query[name];
      if (raw == null) {
        return defaultValue;
      }
      return (Array.isArray(raw) ? raw[0] : raw) as T;
    },
    set(value) {
      const newQuery = { ...route.query };
      if (value === defaultValue) {
        delete newQuery[name];
      }
      else {
        newQuery[name] = value;
      }
      router.replace({ query: newQuery });
    },
  });

  return queryValue;
}
