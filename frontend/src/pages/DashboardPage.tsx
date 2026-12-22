
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Icon } from "@iconify/react";
import { visitService } from "../services/visitService";
import type { Visit } from "../types/visit";

function DashboardPage() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);

  useEffect(() => {
    const loadVisits = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const data = await visitService.getAll();
        setVisits(data);
      } catch (err) {
        console.error("Erreur lors du chargement des visites :", err);
        setError("Impossible de charger les visites. Veuillez réessayer.");
      } finally {
        setIsLoading(false);
      }
    };

    loadVisits();
  }, []);

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(new Date(date));
  };

  const latestVisit = visits.length > 0 ? visits[0] : null;

  return (
    <div className="min-h-screen bg-orange-50/50">
      <header className="sticky top-5 z-40 mx-6 mt-5 flex items-center justify-between rounded-full border border-orange-100 bg-white/95 px-6 py-3 shadow-sm backdrop-blur md:mx-20 md:px-10">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="HOMEGATE" className="w-8 h-8" />
          <h1 className="text-xs font-bold text-orange-700 md:text-base">
            HOME<span className="text-gray-800">GATE</span>
          </h1>
        </div>

        <Link
          to="/"
          className="flex items-center gap-2 text-sm font-medium text-orange-700 hover:text-orange-900"
        >
          <Icon icon="mdi:home-outline" className="text-lg" />
          Accueil
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 md:px-10">
        <div className="mb-10">
          <p className="text-sm font-medium uppercase tracking-wider text-orange-600">
            Espace résident
          </p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            Tableau de bord
          </h2>
          <p className="mt-2 text-gray-500">
            Retrouvez ici l'activité de votre domicile.
          </p>
        </div>

        {/* Statistiques */}
        <section className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total des visites</p>
              <Icon
                icon="mdi:account-group-outline"
                className="text-2xl text-orange-500"
              />
            </div>
            <p className="mt-4 text-3xl font-bold text-gray-900">
              {isLoading ? "—" : visits.length}
            </p>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Dernière visite</p>
              <Icon
                icon="mdi:clock-outline"
                className="text-2xl text-orange-500"
              />
            </div>
            <p className="mt-4 text-base font-semibold text-gray-900">
              {isLoading
                ? "Chargement..."
                : latestVisit
                  ? formatDate(latestVisit.created_at)
                  : "Aucune visite"}
            </p>
          </div>
        </section>

        {/* Historique */}
        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Historique des visites
              </h3>
              <p className="mt-1 text-gray-500">
                Consultez les messages laissés par vos visiteurs.
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 rounded-full border border-orange-200 px-4 py-2 text-sm font-medium text-orange-700 hover:bg-orange-100"
            >
              <Icon icon="mdi:refresh" />
              Actualiser
            </button>
          </div>

          {isLoading && (
            <div className="rounded-2xl bg-white p-10 text-center">
              <Icon
                icon="mdi:loading"
                className="mx-auto animate-spin text-3xl text-orange-500"
              />
              <p className="mt-3 text-sm text-gray-500">
                Chargement des visites...
              </p>
            </div>
          )}

          {error && !isLoading && (
            <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
              <Icon
                icon="mdi:alert-circle-outline"
                className="mx-auto text-3xl text-red-500"
              />
              <p className="mt-3 text-sm text-red-600">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 text-sm font-semibold text-orange-700 hover:underline"
              >
                Réessayer
              </button>
            </div>
          )}

          {!isLoading && !error && visits.length === 0 && (
            <div className="rounded-2xl border border-orange-100 bg-white px-6 py-14 text-center">
              <Icon
                icon="mdi:door-open"
                className="mx-auto text-5xl text-orange-300"
              />
              <h4 className="mt-4 font-semibold text-gray-800">
                Aucune visite pour le moment
              </h4>
              <p className="mt-2 text-sm text-gray-500">
                Les visites confirmées par Kora apparaîtront ici.
              </p>
            </div>
          )}

          {!isLoading && !error && visits.length > 0 && (
            <div className="space-y-3">
              {visits.map((visit) => (
                <button
                  key={visit.id}
                  type="button"
                  onClick={() => setSelectedVisit(visit)}
                  className="flex w-full items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-5 text-left shadow-sm transition hover:border-orange-300 hover:shadow-md"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                      <Icon icon="mdi:account-outline" className="text-2xl" />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900">
                        {visit.visitor_name || "Visiteur inconnu"}
                      </p>
                      <p className="mt-1 truncate text-sm text-gray-500">
                        {visit.visit_reason || "Motif non précisé"}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {formatDate(visit.created_at)}
                      </p>
                    </div>
                  </div>

                  <Icon
                    icon="mdi:chevron-right"
                    className="shrink-0 text-2xl text-gray-400"
                  />
                </button>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Détail d'une visite */}
      {selectedVisit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedVisit(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="visit-detail-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">
                  Détail de la visite
                </p>
                <h3
                  id="visit-detail-title"
                  className="mt-1 text-xl font-bold text-gray-900"
                >
                  {selectedVisit.visitor_name || "Visiteur inconnu"}
                </h3>
              </div>

              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setSelectedVisit(null)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <Icon icon="mdi:close" className="text-xl" />
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Résident demandé
                </p>
                <p className="mt-1 text-gray-800">
                  {selectedVisit.target_resident || "Non précisé"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Motif
                </p>
                <p className="mt-1 text-gray-800">
                  {selectedVisit.visit_reason || "Non précisé"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Message
                </p>
                <p className="mt-1 whitespace-pre-wrap text-gray-800">
                  {selectedVisit.message || "Aucun message"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Transcription
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-600">
                  {selectedVisit.transcript}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Date
                </p>
                <p className="mt-1 text-gray-800">
                  {formatDate(selectedVisit.created_at)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
