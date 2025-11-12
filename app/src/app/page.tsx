"use client";

import { useMemo, useState } from "react";
import { Car, cars } from "../data/cars";
import styles from "./page.module.css";

type SortPreset = "msrp-desc" | "change-desc";

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-US");

const percentFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const formatPercent = (value: number) => {
  const asPercent = percentFormatter.format(value / 100);
  return value > 0 ? `+${asPercent}` : asPercent;
};

const getAvailabilityTone = (status: Car["availability"]) => {
  switch (status) {
    case "In Stock":
      return styles.positive;
    case "Limited":
      return styles.negative;
    default:
      return "";
  }
};

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [availabilityFilter, setAvailabilityFilter] = useState("All Availability");
  const [sortPreset, setSortPreset] = useState<SortPreset>("msrp-desc");

  const typeOptions = useMemo(() => ["All Types", ...Array.from(new Set(cars.map((car) => car.type)))], []);
  const availabilityOptions = useMemo(
    () => ["All Availability", ...Array.from(new Set(cars.map((car) => car.availability)))],
    [],
  );

  const filteredCars = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const scoped = cars
      .filter((car) => {
        const matchesSearch =
          !normalizedSearch ||
          car.brand.toLowerCase().includes(normalizedSearch) ||
          car.model.toLowerCase().includes(normalizedSearch) ||
          `${car.brand} ${car.model}`.toLowerCase().includes(normalizedSearch);

        const matchesType = typeFilter === "All Types" || car.type === typeFilter;
        const matchesAvailability =
          availabilityFilter === "All Availability" || car.availability === availabilityFilter;

        return matchesSearch && matchesType && matchesAvailability;
      })
      .slice();

    switch (sortPreset) {
      case "change-desc":
        return scoped.sort((a, b) => b.monthlyChange - a.monthlyChange);
      case "msrp-desc":
      default:
        return scoped.sort((a, b) => b.msrp - a.msrp);
    }
  }, [searchTerm, typeFilter, availabilityFilter, sortPreset]);

  const stats = useMemo(() => {
    const totalMarketValue = cars.reduce((acc, car) => acc + car.msrp + car.marketAdjustment, 0);
    const highestPrice = Math.max(...cars.map((car) => car.msrp + car.marketAdjustment));
    const averageChange = cars.reduce((acc, car) => acc + car.monthlyChange, 0) / cars.length;

    const hottestModel = cars
      .slice()
      .sort((a, b) => b.monthlyChange - a.monthlyChange)
      .at(0);
    const bestValue = cars
      .slice()
      .sort((a, b) => a.marketAdjustment - b.marketAdjustment)
      .at(0);

    const brandDistribution = Array.from(
      cars.reduce((map, car) => {
        const current = map.get(car.brand) ?? 0;
        map.set(car.brand, current + 1);
        return map;
      }, new Map<string, number>()),
    )
      .sort(([, countA], [, countB]) => countB - countA)
      .slice(0, 8);

    return {
      totalMarketValue,
      highestPrice,
      averageChange,
      hottestModel,
      bestValue,
      brandDistribution,
    };
  }, []);

  return (
    <div className={styles.page}>
      <section className={styles.header}>
        <div className={styles.headline}>
          <div className={styles.badge}>
            Above $100k
            <span className={styles.legendDot} />
            Live Market Pulse
          </div>
          <h1>Luxe Performance Car Price Tracker</h1>
          <p>
            Instant visibility into high-end vehicles over $100,000. Monitor MSRP, real-time market adjustments, and
            availability signals for collectors, brokers, and investors seeking precision in the top-tier segment.
          </p>
        </div>

        <div className={styles.statsGrid}>
          <article className={styles.statCard}>
            <span className={styles.statLabel}>Total Market Value</span>
            <div className={styles.statValue}>{priceFormatter.format(stats.totalMarketValue)}</div>
            <div className={styles.statDelta}>
              {formatPercent(stats.averageChange)} avg. monthly shift across listings
            </div>
          </article>

          <article className={styles.statCard}>
            <span className={styles.statLabel}>Peak MSRP + Adjustment</span>
            <div className={styles.statValue}>{priceFormatter.format(stats.highestPrice)}</div>
            {stats.hottestModel ? (
              <div className={styles.statDelta}>
                {stats.hottestModel.brand} {stats.hottestModel.model} leads growth
              </div>
            ) : null}
          </article>

          <article className={styles.statCard}>
            <span className={styles.statLabel}>Inventory Count</span>
            <div className={styles.statValue}>{numberFormatter.format(cars.length)} builds</div>
            <div className={styles.statDelta}>{formatPercent(stats.averageChange)} blended momentum</div>
          </article>
        </div>
      </section>

      <section className={styles.filters}>
        <div className={styles.filterControls}>
          <label className={styles.search}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by brand or model"
            />
          </label>

          <select
            className={styles.select}
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            {typeOptions.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            className={styles.select}
            value={availabilityFilter}
            onChange={(event) => setAvailabilityFilter(event.target.value)}
          >
            {availabilityOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.toggleGroup} role="group" aria-label="Sort vehicles">
          <button
            className={`${styles.toggleButton} ${sortPreset === "msrp-desc" ? styles.toggleButtonActive : ""}`}
            onClick={() => setSortPreset("msrp-desc")}
            type="button"
          >
            Sort: Price
          </button>
          <button
            className={`${styles.toggleButton} ${sortPreset === "change-desc" ? styles.toggleButtonActive : ""}`}
            onClick={() => setSortPreset("change-desc")}
            type="button"
          >
            Sort: Momentum
          </button>
        </div>
      </section>

      <section className={styles.tableWrapper} aria-live="polite">
        <header className={styles.tableHeader}>
          <span>Vehicle</span>
          <span>Type</span>
          <span>Drivetrain</span>
          <span>MSRP</span>
          <span>Adj.</span>
          <span>Availability</span>
        </header>
        <div className={styles.tableRows}>
          {filteredCars.map((car) => (
            <article key={car.id} className={styles.row}>
              <span className={styles.carTitle}>
                <span className={styles.carBrand}>
                  {car.brand} • {car.year}
                </span>
                <span className={styles.carModel}>{car.model}</span>
              </span>
              <span>
                <span className={styles.chip}>{car.type}</span>
              </span>
              <span>
                <span className={styles.chip}>{car.drivetrain}</span>
              </span>
              <span>
                {priceFormatter.format(car.msrp)}{" "}
                <span className={car.monthlyChange >= 0 ? styles.positive : styles.negative}>
                  ({formatPercent(car.monthlyChange)})
                </span>
              </span>
              <span className={car.marketAdjustment >= 0 ? styles.positive : styles.negative}>
                {car.marketAdjustment >= 0 ? "+" : "-"}
                {priceFormatter.format(Math.abs(car.marketAdjustment))}
              </span>
              <span className={`${styles.chip} ${styles.availability} ${getAvailabilityTone(car.availability)}`}>
                {car.availability}
              </span>
            </article>
          ))}
        </div>

        <footer className={styles.insights}>
          <span className={styles.insightTitle}>Market Intelligence</span>
          <div className={styles.insightList}>
            {stats.hottestModel ? (
              <p>
                <strong>{stats.hottestModel.model}</strong> shows the strongest lift this cycle at{" "}
                {formatPercent(stats.hottestModel.monthlyChange)} and currently trades at{" "}
                {priceFormatter.format(stats.hottestModel.msrp + stats.hottestModel.marketAdjustment)}.
              </p>
            ) : null}
            {stats.bestValue ? (
              <p>
                The most favorable adjustment is on the <strong>{stats.bestValue.brand} {stats.bestValue.model}</strong>,{" "}
                with dealers offering a{" "}
                {stats.bestValue.marketAdjustment < 0 ? "discount" : "markup"} of{" "}
                {priceFormatter.format(Math.abs(stats.bestValue.marketAdjustment))} versus MSRP.
              </p>
            ) : null}
            <div>
              <strong>Leading marques:</strong>
              <div className={styles.brandLegend}>
                {stats.brandDistribution.map(([brand, count]) => (
                  <span key={brand} className={styles.brandChip}>
                    <span className={styles.legendDot} />
                    {brand} · {count}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </footer>
      </section>
    </div>
  );
}
