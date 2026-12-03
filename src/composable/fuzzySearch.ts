import { type MaybeRef, get } from '@vueuse/core';
import Fuse, { type IFuseOptions } from 'fuse.js';

export { useFuzzySearch };

/**
 * 基于 fuse.js 的模糊搜索（与 it-tools 相同的用法）
 * 索引在数据变化时自动重建（例如切换语言后工具名称会重新生成）
 */
function useFuzzySearch<Data>({
  search,
  data,
  options = {},
}: {
  search: MaybeRef<string>
  data: MaybeRef<Data[]>
  options?: IFuseOptions<Data>
}) {
  const fuse = computed(() => new Fuse(get(data), options));

  const searchResult = computed<Data[]>(() => {
    const query = get(search).trim();

    // 空查询时返回全部数据，让面板一打开就有可点击的内容
    if (query === '') {
      return get(data);
    }

    return fuse.value.search(query).map(({ item }) => item);
  });

  return { searchResult };
}
