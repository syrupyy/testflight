<script lang="ts">
  import BuildCard from "./lib/BuildCard.svelte";
  import type {BuildData} from "./lib/types";

  let allBuilds: BuildData[] = $state([]);
  let loading = $state(true);
  let searchQuery = $state("");
  let userFilter = $state<number | null>(null);
  let displayCount = $state(50);
  let sentinel: HTMLDivElement | undefined = $state();

  function readUrlParams() {
    const params = new URLSearchParams(window.location.search);
    searchQuery = params.get("q") ?? "";
    debouncedQuery = searchQuery;
    const u = params.get("user");
    userFilter = u ? Number(u) : null;
  }

  function updateUrl() {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (userFilter !== null) params.set("user", String(userFilter));
    const qs = params.toString();
    const url = qs ? `?${qs}` : window.location.pathname;
    history.replaceState(null, "", url);
  }

  let debounceTimer: ReturnType<typeof setTimeout>;
  let debouncedQuery = $state("");

  readUrlParams();

  $effect(() => {
    import("./builds.json").then(({default: data}) => {
      allBuilds = data;
      loading = false;
    });
  });

  function onSearchInput(e: Event) {
    const value = (e.target as HTMLInputElement).value;
    searchQuery = value;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debouncedQuery = value;
      displayCount = 50;
      updateUrl();
    }, 500);
  }

  const filtered = $derived.by(() => {
    const q = debouncedQuery.toLowerCase();
    let results = allBuilds;
    if (userFilter !== null) {
      results = results.filter((b) => b.user === userFilter);
    }
    if (q) {
      results = results.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.identifier.toLowerCase().includes(q),
      );
    }
    return results;
  });

  const visible = $derived(filtered.slice(0, displayCount));
  const hasMore = $derived(displayCount < filtered.length);

  $effect(() => {
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore) {
          displayCount += 50;
        }
      },
      {rootMargin: "200px"},
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  });

  function handleUserClick(user: number) {
    userFilter = user;
    searchQuery = "";
    debouncedQuery = "";
    displayCount = 50;
    updateUrl();
  }

  function clearUserFilter() {
    userFilter = null;
    displayCount = 50;
    updateUrl();
  }
</script>

<div class="mx-auto max-w-4xl px-4 py-6">
  <h1 class="text-center text-3xl font-bold">
    TestFlight Terascrape (Teraleak) Search
  </h1>
  <h5 class="mt-1 text-center text-neutral-400">
    Over 76,000 unreleased versions of apps found in the 2015 Archiveteam
    TestFlight archive!
  </h5>
  <h6 class="text-center text-neutral-500">
    Files indexed: {loading ? "..." : allBuilds.length.toLocaleString()}
  </h6>

  <input
    type="text"
    class="my-4 w-full rounded-lg border border-neutral-600 bg-neutral-800 px-4 py-2 text-white placeholder-neutral-500 outline-none focus:border-neutral-400"
    placeholder="Search for an app..."
    value={searchQuery}
    oninput={onSearchInput}
  />

  {#if loading}
    <p class="text-center text-neutral-400">Loading builds...</p>
  {:else}
    {#if userFilter !== null}
      <button
        class="mb-4 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white"
        onclick={clearUserFilter}
      >
        User: #{userFilter.toLocaleString()} (click to remove)
      </button>
    {/if}

    {#if filtered.length === 0}
      <p class="text-neutral-500">No results found.</p>
    {:else}
      <div class="flex flex-col gap-4">
        {#each visible as build (build.id + build.version)}
          <BuildCard {build} onUserClick={handleUserClick} />
        {/each}
      </div>

      {#if hasMore}
        <div bind:this={sentinel} class="flex justify-center py-6">
          <img
            src="https://cdn.comic.studio/assets/img/loading.gif"
            alt="Loading..."
            width="44"
            height="44"
          />
        </div>
      {/if}
    {/if}
  {/if}

  <p class="mt-6 text-center text-sm text-neutral-500">
    This is an index of public data. All files archived by <a
      class="text-blue-400 hover:underline"
      href="https://wiki.archiveteam.org/">Archiveteam</a
    >
    and hosted by the
    <a
      class="text-blue-400 hover:underline"
      href="https://archive.org/details/archiveteam_testflight"
      >Internet Archive</a
    ><br />
    Site made by
    <a
      class="text-blue-400 hover:underline"
      href="https://twitter.com/syrupyypluto">syrupyy</a
    >
    Check out my other site,
    <a class="text-blue-400 hover:underline" href="https://comic.studio/"
      >Comic Studio</a
    ><br />
    Thanks to
    <a class="text-blue-400 hover:underline" href="https://github.com/nicolas17"
      >nicolas17</a
    > for extracting the IPA data
  </p>
</div>
