<script lang="ts">
  import type {BuildData} from "./types";

  interface Props {
    build: BuildData;
    onUserClick: (user: number) => void;
  }

  let {build, onUserClick}: Props = $props();
  const archiveBase = "https://web.archive.org/web";

  function formatTimestamp(ts: string): string {
    return `${ts.slice(0, 4)}/${ts.slice(4, 6)}/${ts.slice(6, 11)}:${ts.slice(10, 12)}:${ts.slice(12, 14)}`;
  }

  function handleImgError(e: Event) {
    const img = e.target as HTMLImageElement;
    img.src = "/error.png";
  }

  const iconUrl = $derived(
    `${archiveBase}/2im_/https://testflightapp.com/api/icons/${build.id}/6280ca3ee10631fd6817100ffd1ee849-MTMzMzc3.png`,
  );
  const downloadUrl = $derived(
    build.ipa?.cdnUrl
      ? `${archiveBase}/2if_/${build.ipa.cdnUrl}`
      : `${archiveBase}/2if_/https://testflightapp.com/dashboard/ipa/${build.id}/6280ca3ee10631fd6817100ffd1ee849-MTMzMzc3/`,
  );
  const ipaEntries = $derived(
    build.ipa
      ? (Object.entries(build.ipa) as [string, string | number][])
      : null,
  );
</script>

<div class="flex gap-4 rounded-3xl bg-neutral-800 p-4 overflow-hidden">
  <img
    class="h-[114px] w-[114px] shrink-0 rounded-2xl object-cover"
    src={iconUrl}
    alt={build.title}
    loading="lazy"
    onerror={handleImgError}
  />
  <div class="flex min-w-0 flex-col justify-center">
    <h5 class="wrap-break-word text-lg font-semibold">{build.title}</h5>
    <h6 class="wrap-break-word text-neutral-400">{build.identifier}</h6>
    {#if ipaEntries}
      <details>
        <summary class="cursor-pointer select-none font-medium"
          >IPA Details</summary
        >
        <code class="block wrap-break-word whitespace-pre-line text-sm">
          {#if build.user != null}user: <button
              class="text-blue-400 hover:underline"
              onclick={() => onUserClick(build.user)}
              >#{build.user.toLocaleString()}</button
            >{"\n"}{/if}{#each ipaEntries as [key, value], i}{#if i > 0}{"\n"}{/if}{key}:
            {#if key === "innerTimestamp" && value}{formatTimestamp(
                String(value),
              )}{:else if key === "size"}{Number(value).toLocaleString()} bytes{:else}{value}{/if}{/each}
        </code>
      </details>
    {/if}
    <div class="mt-1 flex flex-wrap items-center gap-2">
      <span class="select-none font-medium text-neutral-300">Download:</span>
      <a
        class="rounded px-2 py-1 text-sm font-medium text-white {build.available ===
        null
          ? 'bg-neutral-500'
          : build.available
            ? build.ipa
              ? 'bg-green-600'
              : 'bg-yellow-600'
            : 'bg-red-600'}"
        href={downloadUrl}
        target="_blank"
        rel="noreferrer">{build.version}</a
      >
    </div>
  </div>
</div>
