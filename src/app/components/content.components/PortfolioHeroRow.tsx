"use client";
import { CSSProperties, useRef, useState } from "react";
import Chip from "@/app/components/base.components/Chip";
import IconButton from "@/app/components/base.components/IconButton";
import { InfoIcon, SearchIcon } from "@/app/components/base.components/Icons";
import Label from "@/app/components/base.components/Label";
import { portfolioStats } from "@/lib/portfolio";

/* empty space between the hero text and the stats grid: the open stat grows left into it */
function measureReach(hero: HTMLElement, grid: HTMLElement) {
  const range = document.createRange();
  const textRight = Math.max(
    ...[...hero.children].map((el) => {
      range.selectNodeContents(el);
      return range.getBoundingClientRect().right;
    }),
  );
  const gridBox = grid.getBoundingClientRect();
  const heroBox = hero.getBoundingClientRect();
  if (heroBox.right > gridBox.left || heroBox.bottom <= gridBox.top) return 0;
  return Math.max(0, Math.floor(gridBox.left - textRight - 32));
}

/* 2x2 grid: the open stat grows from the corner it sits in */
const cornerOf = (index: number) =>
  `${index < 2 ? "top" : "bottom"}-${index % 2 ? "right" : "left"}`;

export default function PortfolioHeroRow() {
  const heroRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [infoOpen, setInfoOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [reach, setReach] = useState(0);

  const openIndex = portfolioStats.findIndex((stat) => stat.id === openId);
  const current = portfolioStats[openIndex];

  const reset = () => {
    setQuery("");
    setInfoOpen(false);
    setSearchOpen(false);
  };
  const pickStat = (id: string) => {
    reset();
    if (heroRef.current && gridRef.current)
      setReach(measureReach(heroRef.current, gridRef.current));
    setOpenId(openId === id ? null : id);
  };
  const close = () => {
    reset();
    setOpenId(null);
  };
  const toggleSearch = () => {
    setSearchOpen(!searchOpen);
    setQuery("");
  };

  /* every word typed must match somewhere in the item's search text */
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const groups = (current?.groups ?? [])
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          !item.search || words.every((word) => item.search!.includes(word)),
      ),
    }))
    .filter((group) => group.items.length);
  const showGroupTitles = (current?.groups.length ?? 0) > 1;

  return (
    <div id="portfolio-hero-row" className="portfolio-hero-row">
      <header id="portfolio-hero" ref={heroRef} className="portfolio-hero">
        <h1 id="portfolio-hero-title" className="portfolio-hero-title">
          Portfolio
        </h1>
        <p id="portfolio-hero-text" className="portfolio-hero-text">
          Client work and my own projects, with the stack behind each one.
        </p>
      </header>
      <div
        id="portfolio-stats"
        ref={gridRef}
        className="portfolio-stats"
        data-expanded={!!current}
      >
        {portfolioStats.map((stat) => (
          <button
            key={stat.id}
            id="portfolio-stat"
            type="button"
            aria-expanded={stat.id === openId}
            onClick={() => pickStat(stat.id)}
            className="base-tile portfolio-stat"
          >
            <span id="portfolio-stat-value" className="portfolio-stat-value">
              {stat.count}
            </span>
            <span id="portfolio-stat-label" className="portfolio-stat-label">
              {stat.label}
            </span>
          </button>
        ))}

        {current && infoOpen && (
          <>
            <div
              id="stat-info-backdrop"
              className="portfolio-info-backdrop"
              onClick={() => setInfoOpen(false)}
            />
            <section
              id="stat-info-modal"
              role="dialog"
              aria-label={`About ${current.label}`}
              className="base-card portfolio-info-modal"
            >
              <div id="stat-info-modal-head" className="portfolio-dialog-head">
                <Label id="stat-info-modal-title" as="h2">
                  {current.label}
                </Label>
                <IconButton
                  id="stat-info-modal-close"
                  label="Close"
                  onClick={() => setInfoOpen(false)}
                  className="portfolio-push-end"
                >
                  ×
                </IconButton>
              </div>
              <p id="stat-info-modal-text" className="portfolio-info-modal-text">
                {current.info}
              </p>
            </section>
          </>
        )}

        {current && (
          <section
            id="stat-detail"
            aria-label={current.label}
            data-corner={cornerOf(openIndex)}
            className="base-card portfolio-stat-detail"
            style={{ "--stat-reach": `${reach}px` } as CSSProperties}
          >
            <div id="stat-detail-head" className="portfolio-dialog-head">
              <div
                id="stat-detail-title-col"
                className="portfolio-stat-detail-title-col"
              >
                <div
                  id="stat-detail-title-row"
                  className="portfolio-stat-detail-title-row"
                >
                  <Label id="stat-detail-title" as="h2">
                    {current.label}
                  </Label>
                  <IconButton
                    id="stat-detail-info-button"
                    label={`About ${current.label}`}
                    onClick={() => setInfoOpen(true)}
                    accent
                  >
                    <InfoIcon size={14} />
                  </IconButton>
                </div>
              </div>
              {current.search && searchOpen && (
                <input
                  id="stat-detail-search"
                  type="search"
                  placeholder={`Search ${current.label.toLowerCase()}…`}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="base-chip portfolio-stat-detail-search"
                />
              )}
              <div id="stat-detail-actions" className="portfolio-stat-detail-actions">
                {current.search && (
                  <IconButton
                    id="stat-detail-search-button"
                    label={`Search ${current.label}`}
                    expanded={searchOpen}
                    onClick={toggleSearch}
                  >
                    <SearchIcon size={15} />
                  </IconButton>
                )}
                <IconButton id="stat-detail-close" label="Close" onClick={close}>
                  ×
                </IconButton>
              </div>
            </div>
            <div id="stat-detail-scroll" className="portfolio-stat-detail-scroll">
              <div id="stat-detail-groups" className="portfolio-stat-detail-groups">
                {groups.map((group) => (
                  <div
                    key={group.title}
                    id="stat-detail-group"
                    className="portfolio-stat-detail-group"
                  >
                    {showGroupTitles && (
                      <Label id="stat-detail-group-title" as="h3">
                        {group.title}
                      </Label>
                    )}
                    <div id="stat-detail-chips" className="portfolio-stat-detail-chips">
                      {group.items.map((item) => (
                        <Chip
                          key={item.name}
                          id="stat-detail-chip"
                          small
                          sub={item.count === undefined ? undefined : `×${item.count}`}
                        >
                          {item.name}
                        </Chip>
                      ))}
                    </div>
                  </div>
                ))}
                {!groups.length && (
                  <p id="stat-detail-empty" className="portfolio-stat-detail-empty">
                    Nothing matches “{query}”.
                  </p>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
