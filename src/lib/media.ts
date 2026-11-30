export type MediaKind = "photo" | "video";

export interface ArchiveMediaEntry {
  id: string;
  title: string;
  caption: string;
  kind: MediaKind;
  /** Full-resolution media URL (loaded only when expanded in the lightbox) */
  src: string;
  /** Lightweight grid/preview image URL */
  thumbSrc: string;
  poster?: string;
  width: number;
  height: number;
  aspectRatio: number;
  createdAt: string;
  order?: number;
}

export const CLOUDINARY_CLOUD_NAME = "sv4v6yug";
export const CLOUDINARY_TAG = "portfolio";
export const CLOUDINARY_IMAGE_TAGS = ["portfolio"] as const;
export const CLOUDINARY_VIDEO_TAGS = [
  "portfolio",
  "edit",
  "talking",
  "meme",
] as const;
export const CLOUDINARY_TAGS = CLOUDINARY_VIDEO_TAGS;

const CLOUDINARY_LIST_TTL_MS = 10 * 60 * 1000;
const SESSION_CACHE_PREFIX = "cld_list_v1:";

interface CloudinaryListResource {
  public_id: string;
  version?: number;
  format?: string;
  width?: number;
  height?: number;
  created_at?: string;
  context?: {
    custom?: {
      title?: string;
      caption?: string;
      alt?: string;
      description?: string;
      [key: string]: string | undefined;
    };
  };
}

interface CloudinaryListResponse {
  resources?: CloudinaryListResource[];
}

interface SessionCachedList {
  expiresAt: number;
  resources: CloudinaryListResource[];
}

function encodePublicId(publicId: string): string {
  return publicId
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function humanizePublicId(publicId: string): string {
  const filename = publicId.split("/").pop() ?? publicId;
  const cleaned = filename.replace(/[_-]+/g, " ").trim();
  if (!cleaned) return "Untitled";
  return cleaned.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function buildCloudinaryMediaUrl(
  publicId: string,
  kind: MediaKind,
  version?: number,
  cloudName = CLOUDINARY_CLOUD_NAME,
  imageWidth = 1600
): string {
  const resourceType = kind === "video" ? "video" : "image";
  const transforms =
    kind === "video"
      ? "f_auto,q_auto:good,c_limit,h_1080"
      : `f_auto,q_auto,c_limit,w_${imageWidth}`;
  const versionSegment = version ? `v${version}/` : "";
  return `https://res.cloudinary.com/${cloudName}/${resourceType}/upload/${transforms}/${versionSegment}${encodePublicId(publicId)}`;
}

export function buildCloudinaryMarqueePhotoUrl(
  publicId: string,
  version?: number,
  cloudName = CLOUDINARY_CLOUD_NAME
): string {
  const versionSegment = version ? `v${version}/` : "";
  return `https://res.cloudinary.com/${cloudName}/image/upload/c_fill,g_auto,w_400,h_240,f_auto,q_auto:good/${versionSegment}${encodePublicId(publicId)}`;
}

function normalizeStartOffset(rawOffset: string): string {
  const cleaned = rawOffset.replace(/^so_/i, "").trim();
  if (!cleaned) return "0";

  // Convert mm:ss or hh:mm:ss (e.g. "0:03", "1:25") into seconds for Cloudinary so_
  if (/^\d+(?::\d{1,2}){1,2}(?:\.\d+)?$/.test(cleaned)) {
    const parts = cleaned.split(":").map(Number);
    const seconds = parts.reduce((total, part) => total * 60 + part, 0);
    return String(seconds);
  }

  return cleaned;
}

export function buildCloudinaryVideoPoster(
  publicId: string,
  version?: number,
  cloudName = CLOUDINARY_CLOUD_NAME,
  startOffset = "0",
  width = 800
): string {
  const versionSegment = version ? `v${version}/` : "";
  const normalizedOffset = normalizeStartOffset(startOffset);
  return `https://res.cloudinary.com/${cloudName}/video/upload/so_${encodeURIComponent(normalizedOffset)},f_auto,q_auto:good,c_limit,w_${width}/${versionSegment}${encodePublicId(publicId)}.jpg`;
}

function resolveVideoPoster(
  resource: CloudinaryListResource,
  cloudName: string
): string {
  const custom = resource.context?.custom;
  const customPoster = custom?.poster?.trim() || custom?.thumbnail?.trim();

  if (customPoster) {
    if (/^https?:\/\//i.test(customPoster)) {
      return customPoster;
    }
    return buildCloudinaryMediaUrl(
      customPoster,
      "photo",
      undefined,
      cloudName,
      800
    );
  }

  const customOffset =
    custom?.poster_time?.trim() ||
    custom?.thumbnail_time?.trim() ||
    custom?.poster_offset?.trim() ||
    custom?.so?.trim();

  return buildCloudinaryVideoPoster(
    resource.public_id,
    resource.version,
    cloudName,
    customOffset || "0"
  );
}

function mapCloudinaryResource(
  resource: CloudinaryListResource,
  kind: MediaKind,
  cloudName: string,
  options?: { imageWidth?: number; marqueeCrop?: boolean }
): ArchiveMediaEntry {
  const imageWidth = options?.imageWidth ?? 1600;
  const custom = resource.context?.custom;
  const rawTitle = custom?.title?.trim() || custom?.caption?.trim();
  const title = rawTitle || humanizePublicId(resource.public_id);

  // Use description/alt, or caption when a separate title was provided
  const caption =
    custom?.description?.trim() ||
    custom?.alt?.trim() ||
    (custom?.title?.trim() && custom?.caption?.trim()
      ? custom.caption.trim()
      : "");

  const width =
    typeof resource.width === "number" && resource.width > 0
      ? resource.width
      : 1600;
  const height =
    typeof resource.height === "number" && resource.height > 0
      ? resource.height
      : 1000;

  // Clamp ratio so extreme panoramas or vertical strips remain balanced in the gallery
  const rawRatio = width / height;
  const aspectRatio = Math.max(0.62, Math.min(2.25, rawRatio));

  const rawOrder =
    custom?.order?.trim() ||
    custom?.sort_order?.trim() ||
    custom?.position?.trim();
  const parsedOrder = rawOrder ? Number(rawOrder) : NaN;
  const order = Number.isFinite(parsedOrder) ? parsedOrder : undefined;

  const poster =
    kind === "video" ? resolveVideoPoster(resource, cloudName) : undefined;

  const src =
    kind === "photo" && options?.marqueeCrop
      ? buildCloudinaryMarqueePhotoUrl(
          resource.public_id,
          resource.version,
          cloudName
        )
      : buildCloudinaryMediaUrl(
          resource.public_id,
          kind,
          resource.version,
          cloudName,
          imageWidth
        );

  const thumbSrc = kind === "video" ? (poster ?? src) : src;

  return {
    id: `${kind}:${resource.public_id}`,
    title,
    caption,
    kind,
    src,
    thumbSrc,
    poster,
    width,
    height,
    aspectRatio,
    createdAt: resource.created_at ?? "",
    order,
  };
}

const rawResourceListCache = new Map<
  string,
  Promise<CloudinaryListResource[]>
>();

function readSessionCachedList(
  cacheKey: string
): CloudinaryListResource[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(
      `${SESSION_CACHE_PREFIX}${cacheKey}`
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionCachedList;
    if (
      !parsed ||
      typeof parsed.expiresAt !== "number" ||
      !Array.isArray(parsed.resources) ||
      Date.now() > parsed.expiresAt
    ) {
      window.sessionStorage.removeItem(`${SESSION_CACHE_PREFIX}${cacheKey}`);
      return null;
    }
    return parsed.resources;
  } catch {
    return null;
  }
}

function writeSessionCachedList(
  cacheKey: string,
  resources: CloudinaryListResource[]
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: SessionCachedList = {
      expiresAt: Date.now() + CLOUDINARY_LIST_TTL_MS,
      resources,
    };
    window.sessionStorage.setItem(
      `${SESSION_CACHE_PREFIX}${cacheKey}`,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

export function clearCloudinaryMediaCache(): void {
  rawResourceListCache.clear();
  if (typeof window === "undefined") return;
  try {
    for (let i = window.sessionStorage.length - 1; i >= 0; i--) {
      const key = window.sessionStorage.key(i);
      if (key?.startsWith(SESSION_CACHE_PREFIX)) {
        window.sessionStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

async function fetchRawResourceList(
  resourceType: "image" | "video",
  cloudName: string,
  tag: string
): Promise<CloudinaryListResource[]> {
  const cacheKey = `${cloudName}:${resourceType}:${tag}`;
  const cached = rawResourceListCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const sessionCached = readSessionCachedList(cacheKey);
  if (sessionCached) {
    const resolved = Promise.resolve(sessionCached);
    rawResourceListCache.set(cacheKey, resolved);
    return resolved;
  }

  const request = (async () => {
    const url = `https://res.cloudinary.com/${encodeURIComponent(cloudName)}/${resourceType}/list/${encodeURIComponent(tag)}.json`;
    const response = await fetch(url);

    // Cloudinary returns 404 when zero assets of that type carry the tag
    if (response.status === 404) {
      writeSessionCachedList(cacheKey, []);
      return [];
    }

    if (response.status === 401 || response.status === 403) {
      throw new Error(
        "Cloudinary resource list access is restricted. Check Settings -> Security -> Resource list."
      );
    }

    if (!response.ok) {
      throw new Error(
        `Failed to load Cloudinary ${resourceType}s (${response.status}).`
      );
    }

    const data = (await response.json()) as CloudinaryListResponse;
    const resources = Array.isArray(data.resources) ? data.resources : [];
    writeSessionCachedList(cacheKey, resources);
    return resources;
  })();

  rawResourceListCache.set(cacheKey, request);

  try {
    return await request;
  } catch (err) {
    rawResourceListCache.delete(cacheKey);
    throw err;
  }
}

async function fetchResourceListByType(
  resourceType: "image" | "video",
  cloudName: string,
  tag: string,
  signal?: AbortSignal,
  options?: { imageWidth?: number; marqueeCrop?: boolean }
): Promise<ArchiveMediaEntry[]> {
  const resources = await fetchRawResourceList(resourceType, cloudName, tag);
  if (signal?.aborted) {
    return [];
  }
  const kind: MediaKind = resourceType === "video" ? "video" : "photo";
  return resources.map((item) =>
    mapCloudinaryResource(item, kind, cloudName, options)
  );
}

function dedupeAndSortEntries(items: ArchiveMediaEntry[]): ArchiveMediaEntry[] {
  const deduped = new Map<string, ArchiveMediaEntry>();
  for (const item of items) {
    if (!deduped.has(item.id)) {
      deduped.set(item.id, item);
    }
  }

  return Array.from(deduped.values()).sort((a, b) => {
    if (a.order !== undefined && b.order !== undefined) {
      return a.order - b.order;
    }
    if (a.order !== undefined) return -1;
    if (b.order !== undefined) return 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function fetchCloudinaryTaggedPhotos(
  cloudName = CLOUDINARY_CLOUD_NAME,
  tag?: string,
  signal?: AbortSignal,
  options?: { imageWidth?: number; marqueeCrop?: boolean }
): Promise<ArchiveMediaEntry[]> {
  const imageTags = tag ? [tag] : [...CLOUDINARY_IMAGE_TAGS];

  const photoBatches = await Promise.all(
    imageTags.map((t) =>
      fetchResourceListByType("image", cloudName, t, signal, {
        imageWidth: options?.imageWidth ?? 800,
        marqueeCrop: options?.marqueeCrop ?? true,
      })
    )
  );

  return dedupeAndSortEntries(photoBatches.flat());
}

export async function fetchCloudinaryTaggedMedia(
  cloudName = CLOUDINARY_CLOUD_NAME,
  tag?: string,
  signal?: AbortSignal
): Promise<ArchiveMediaEntry[]> {
  const imageTags = tag ? [tag] : [...CLOUDINARY_IMAGE_TAGS];
  const videoTags = tag ? [tag] : [...CLOUDINARY_VIDEO_TAGS];

  const [photoBatches, videoBatches] = await Promise.all([
    Promise.all(
      imageTags.map((t) =>
        fetchResourceListByType("image", cloudName, t, signal)
      )
    ),
    Promise.all(
      videoTags.map((t) =>
        fetchResourceListByType("video", cloudName, t, signal)
      )
    ),
  ]);

  return dedupeAndSortEntries([...photoBatches.flat(), ...videoBatches.flat()]);
}

/**
 * Packs items into balanced horizontal rows so every item in a row shares the
 * exact same rendered height while preserving each asset's natural aspect ratio.
 */
export function groupMediaIntoRows(
  items: ArchiveMediaEntry[],
  targetRowAspectSum = 3.1
): ArchiveMediaEntry[][] {
  const rows: ArchiveMediaEntry[][] = [];
  let currentRow: ArchiveMediaEntry[] = [];
  let currentSum = 0;

  for (const item of items) {
    currentRow.push(item);
    currentSum += item.aspectRatio;

    if (currentSum >= targetRowAspectSum || currentRow.length >= 3) {
      rows.push(currentRow);
      currentRow = [];
      currentSum = 0;
    }
  }

  if (currentRow.length > 0) {
    rows.push(currentRow);
  }

  return rows;
}
