// The two PhotoSwipe plugins ship without types.
declare module "photoswipe-dynamic-caption-plugin" {
  import type PhotoSwipeLightbox from "photoswipe/lightbox";
  export default class PhotoSwipeDynamicCaption {
    constructor(
      lightbox: PhotoSwipeLightbox,
      options?: {
        type?: "auto" | "below" | "aside";
        captionContent?: string | ((slide: { data: { alt?: string; captionHtml?: string } }) => string);
      },
    );
  }
}

declare module "photoswipe-deep-zoom-plugin" {
  import type PhotoSwipeLightbox from "photoswipe/lightbox";
  export default class PhotoSwipeDeepZoom {
    constructor(lightbox: PhotoSwipeLightbox, options?: { tileSize?: number });
  }
}

declare module "photoswipe-dynamic-caption-plugin/photoswipe-dynamic-caption-plugin.css";
