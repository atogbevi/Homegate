
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Icon } from "@iconify/react";

import { visitService } from "../services/visitService";
import type { Visit } from "../types/visit";

type SortOrder = "newest" | "oldest";

function DashboardPage() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);

  // Chargement des visites
  const loadVisits = useCallback(async (initial = false) => {
    if (initial) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    setError(null);

    try {
      const data = await visitService.getAll();
      setVisits(data);
    } catch (err) {
      console.error("Erreur lors du chargement des visites :", err);
      setError("Impossible de charger les visites. Vérifiez votre connexion.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadVisits(true);
  }, [loadVisits]);

  // Fermeture de la fenêtre de détail avec la touche Échap
  useEffect(() => {
    if (!selectedVisit) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedVisit(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedVisit]);

  // Formatage des dates
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date indisponible";
    }

    return new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(parsedDate);
  };

  const formatShortDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date indisponible";
    }

    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(parsedDate);
  };

  // Recherche et tri
  const filteredVisits = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("fr");

    const filtered = visits.filter((visit) => {
      const searchableContent = [
        visit.visitor_name,
        visit.target_resident,
        visit.visit_reason,
        visit.message,
        visit.transcript,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("fr");

      return searchableContent.includes(query);
    });

    return filtered.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });
  }, [visits, searchQuery, sortOrder]);

  // Statistiques
  const todayVisits = useMemo(() => {
    const today = new Date();

    return visits.filter((visit) => {
      const date = new Date(visit.created_at);

      return (
        !Number.isNaN(date.getTime()) &&
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      );
    }).length;
  }, [visits]);

  const latestVisit = useMemo(() => {
    return visits
      .filter((visit) => !Number.isNaN(new Date(visit.created_at).getTime()))
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      )[0] ?? null;
  }, [visits]);

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* En-tête */}
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="HOMEGATE"
              className="h-8 w-8 object-contain"
            />

            <span className="text-lg font-bold tracking-tight text-gray-900">
              HOME<span className="text-orange-500">GATE</span>
            </span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-orange-50 hover:text-orange-600"
          >
            <Icon icon="mdi:home-outline" className="text-lg" />
            <span>Accueil</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-14">
        {/* Présentation */}
        <section className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-orange-500">
            Espace résident
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
            Tableau de bord
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500 md:text-base">
            Retrouvez l'activité de votre domicile et consultez les messages
            laissés par vos visiteurs.
          </p>
        </section>

        {/* Statistiques */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Total des visites"
            value={isLoading ? "—" : String(visits.length)}
            icon="mdi:account-group-outline"
          />

          <StatCard
            label="Visites aujourd'hui"
            value={isLoading ? "—" : String(todayVisits)}
            icon="mdi:calendar-today"
          />

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Dernière visite
              </p>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                <Icon icon="mdi:clock-outline" className="text-xl" />
              </div>
            </div>

            <p className="mt-5 text-base font-semibold text-gray-900">
              {isLoading
                ? "Chargement..."
                : latestVisit
                  ? formatShortDate(latestVisit.created_at)
                  : "Aucune visite"}
            </p>

            {latestVisit && (
              <p className="mt-1 text-xs text-gray-400">
                {latestVisit.visitor_name || "Visiteur inconnu"}
              </p>
            )}
          </div>
        </section>

        {/* Historique des visites */}
        <section className="mt-12">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h2 className="text-xl font-bold text-gray-900 md:text-2xl">
                Historique des visites
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Consultez et recherchez les visites enregistrées par Kora.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadVisits()}
              disabled={isLoading || isRefreshing}
              className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-orange-200 bg-white px-5 py-2.5 text-sm font-semibold text-orange-600 transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50 md:self-auto"
            >
              <Icon
                icon="mdi:refresh"
                className={`text-lg ${isRefreshing ? "animate-spin" : ""}`}
              />
              {isRefreshing ? "Actualisation..." : "Actualiser"}
            </button>
          </div>

          {/* Recherche et tri */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Icon
                icon="mdi:magnify"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-gray-400"
              />

              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Rechercher un visiteur, un résident, un motif..."
                aria-label="Rechercher une visite"
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div className="relative sm:w-52">
              <Icon
                icon="mdi:sort"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-gray-400"
              />

              <select
                value={sortOrder}
                onChange={(event) =>
                  setSortOrder(event.target.value as SortOrder)
                }
                aria-label="Trier les visites"
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-10 text-sm text-gray-700 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              >
                <option value="newest">Plus récentes</option>
                <option value="oldest">Plus anciennes</option>
              </select>

              <Icon
                icon="mdi:chevron-down"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg text-gray-400"
              />
            </div>
          </div>

          {/* Nombre de résultats */}
          {!isLoading && !error && (
            <p className="mt-5 text-xs text-gray-400">
              {filteredVisits.length} résultat
              {filteredVisits.length !== 1 ? "s" : ""}
              {searchQuery.trim() ? " pour votre recherche" : ""}
            </p>
          )}

          {/* Chargement */}
          {isLoading && (
            <div className="mt-5 flex flex-col items-center rounded-2xl border border-gray-100 bg-white px-6 py-16">
              <Icon
                icon="mdi:loading"
                className="animate-spin text-4xl text-orange-500"
              />

              <p className="mt-4 text-sm text-gray-500">
                Chargement des visites...
              </p>
            </div>
          )}

          {/* Erreur */}
          {!isLoading && error && (
            <div className="mt-5 rounded-2xl border border-red-100 bg-white px-6 py-12 text-center">
              <Icon
                icon="mdi:alert-circle-outline"
                className="mx-auto text-4xl text-red-400"
              />

              <p className="mt-3 text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => void loadVisits(true)}
                className="mt-5 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                Réessayer
              </button>
            </div>
          )}

          {/* Aucun résultat */}
          {!isLoading && !error && filteredVisits.length === 0 && (
            <div className="mt-5 rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center">
              <Icon
                icon={
                  searchQuery.trim()
                    ? "mdi:magnify-close"
                    : "mdi:door-open"
                }
                className="mx-auto text-5xl text-orange-300"
              />

              <h3 className="mt-4 font-semibold text-gray-800">
                {searchQuery.trim()
                  ? "Aucun résultat trouvé"
                  : "Aucune visite pour le moment"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                {searchQuery.trim()
                  ? "Essayez avec un autre nom, un autre motif ou un autre mot-clé."
                  : "Les visites confirmées par Kora apparaîtront ici."}
              </p>

              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-5 text-sm font-semibold text-orange-600 hover:underline"
                >
                  Effacer la recherche
                </button>
              )}
            </div>
          )}

          {/* Liste des visites */}
          {!isLoading && !error && filteredVisits.length > 0 && (
            <div className="mt-4 space-y-3">
              {filteredVisits.map((visit) => (
                <button
                  key={visit.id}
                  type="button"
                  onClick={() => setSelectedVisit(visit)}
                  className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md sm:p-5"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-500 transition group-hover:bg-orange-100">
                      <Icon
                        icon="mdi:account-outline"
                        className="text-2xl"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900">
                        {visit.visitor_name || "Visiteur inconnu"}
                      </p>

                      <p className="mt-1 truncate text-sm text-gray-500">
                        {visit.visit_reason || "Motif non précisé"}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Icon icon="mdi:account-outline" />
                          {visit.target_resident || "Résident non précisé"}
                        </span>

                        <span className="flex items-center gap-1">
                          <Icon icon="mdi:calendar-outline" />
                          {formatDate(visit.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Icon
                    icon="mdi:chevron-right"
                    className="shrink-0 text-2xl text-gray-300 transition group-hover:translate-x-1 group-hover:text-orange-500"
                  />
                </button>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Fenêtre de détail */}
      {selectedVisit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedVisit(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="visit-detail-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-500">
                  Détail de la visite
                </p>

                <h2
                  id="visit-detail-title"
                  className="mt-2 text-2xl font-bold text-gray-900"
                >
                  {selectedVisit.visitor_name || "Visiteur inconnu"}
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Visite #{selectedVisit.id}
                </p>
              </div>

              <button
                type="button"
                aria-label="Fermer les détails"
                onClick={() => setSelectedVisit(null)}
                className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <Icon icon="mdi:close" className="text-xl" />
              </button>
            </div>

            <div className="mt-7 space-y-6">
              <DetailItem
                label="Résident demandé"
                value={selectedVisit.target_resident}
                fallback="Non précisé"
                icon="mdi:account"
              />

              <DetailItem
                label="Motif de la visite"
                value={selectedVisit.visit_reason}
                fallback="Non précisé"
                icon="mdi:clipboard-text-outline"
              />

              <DetailItem
                label="Message laissé"
                value={selectedVisit.message}
                fallback="Aucun message"
                icon="mdi:message-text-outline"
              />

              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Icon
                    icon="mdi:text-box-outline"
                    className="text-lg text-orange-500"
                  />

                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Transcription originale
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                    {selectedVisit.transcript || "Aucune transcription"}
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Icon
                    icon="mdi:calendar-clock"
                    className="text-lg text-orange-500"
                  />

                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Date et heure
                  </p>
                </div>

                <p className="text-sm text-gray-700">
                  {formatDate(selectedVisit.created_at)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedVisit(null)}
              className="mt-8 w-full rounded-full bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Carte de statistique
interface StatCardProps {
  label: string;
  value: string;
  icon: string;
}

function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{label}</p>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
          <Icon icon={icon} className="text-xl" />
        </div>
      </div>

      <p className="mt-5 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

// Élément de détail d'une visite
interface DetailItemProps {
  label: string;
  value: string | null;
  fallback: string;
  icon: string;
}

function DetailItem({ label, value, fallback, icon }: DetailItemProps) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <Icon icon={icon} className="text-lg text-orange-500" />

        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          {label}
        </p>
      </div>

      <p className="text-sm leading-6 text-gray-700">
        {value?.trim() || fallback}
      </p>
    </div>
  );
}

export default DashboardPage;
