import { MapPin } from 'lucide-react';
import { formatShootDate, formatTime12Hour } from '../lib/formatters';
import type { CallSheet as CallSheetData, CastMember, Scene } from '../types';
import { EmptyState } from './EmptyState';

type CallSheetProps = {
  callSheet: CallSheetData;
  sortedScenes: Scene[];
  sortedCast: CastMember[];
  variant?: 'preview' | 'public';
};

export function CallSheet({
  callSheet,
  sortedScenes,
  sortedCast,
  variant = 'preview',
}: CallSheetProps) {
  const formattedDate = formatShootDate(callSheet.shootDate);
  const formattedGeneralCall = formatTime12Hour(callSheet.generalCallTime);
  const trimmedLocation = callSheet.location.trim();

  return (
    <article
      className={`call-sheet-doc call-sheet-doc--${variant}`}
      aria-label="Production Call Sheet"
    >
      <header className="doc-header">
        <div className="doc-header__brand">
          <div className="doc-header__brand-left">
            <img
              src="/pauly-jr-logo.png"
              alt="Pauly Jr. Pictures logo"
              className="doc-header__logo"
              width={34}
              height={34}
            />
            <div className="doc-header__company">PAULY JR. PICTURES</div>
          </div>
          <div className="doc-header__type">PRODUCTION CALL SHEET</div>
        </div>

        <div className="doc-header__details">
          <div className="doc-header__meta">
            <h2
              className={`doc-header__date ${
                formattedDate ? '' : 'doc-header__placeholder'
              }`}
            >
              {formattedDate ? formattedDate.toUpperCase() : 'SHOOT DATE NOT SET'}
            </h2>
            <p
              className={`doc-header__location ${
                trimmedLocation ? '' : 'doc-header__placeholder'
              }`}
            >
              <MapPin size={14} aria-hidden="true" />
              <span>
                {trimmedLocation
                  ? trimmedLocation.toUpperCase()
                  : 'LOCATION NOT SET'}
              </span>
            </p>
          </div>

          <div className="general-call-box">
            <span className="general-call-box__label">GENERAL CALL</span>
            <span
              className={`general-call-box__time ${
                formattedGeneralCall ? '' : 'general-call-box__time--empty'
              }`}
            >
              {formattedGeneralCall || '--:--'}
            </span>
          </div>
        </div>
      </header>

      <section className="doc-section" aria-labelledby="doc-scenes-heading">
        <div className="doc-section__header">
          <h3 id="doc-scenes-heading" className="doc-section__title">
            SCENE SCHEDULE
          </h3>
          {sortedScenes.length > 0 ? (
            <span className="doc-section__count">
              {sortedScenes.length} {sortedScenes.length === 1 ? 'scene' : 'scenes'}
            </span>
          ) : null}
        </div>

        {sortedScenes.length === 0 ? (
          <EmptyState variant="document" message="No scenes added yet." />
        ) : (
          <div className="doc-table-wrap">
            <table className="doc-table doc-table--scenes">
              <thead>
                <tr>
                  <th scope="col" className="doc-table__col-scene">
                    Scene
                  </th>
                  <th scope="col">Description</th>
                  <th scope="col" className="doc-table__col-time">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedScenes.map((scene) => (
                  <tr key={scene.id}>
                    <td className="doc-table__scene-num">{scene.sceneNumber}</td>
                    <td className="doc-table__desc">{scene.description}</td>
                    <td className="doc-table__time">
                      {formatTime12Hour(scene.time)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="doc-section" aria-labelledby="doc-cast-heading">
        <div className="doc-section__header">
          <h3 id="doc-cast-heading" className="doc-section__title">
            CAST &amp; CALL TIMES
          </h3>
          {sortedCast.length > 0 ? (
            <span className="doc-section__count">
              {sortedCast.length} {sortedCast.length === 1 ? 'actor' : 'actors'}
            </span>
          ) : null}
        </div>

        {sortedCast.length === 0 ? (
          <EmptyState variant="document" message="No cast members added yet." />
        ) : (
          <div className="doc-table-wrap">
            <table className="doc-table doc-table--cast">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Character</th>
                  <th scope="col" className="doc-table__col-time">
                    Call Time
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedCast.map((member) => (
                  <tr key={member.id}>
                    <td className="doc-table__cast-name">{member.name}</td>
                    <td className="doc-table__character">{member.character}</td>
                    <td className="doc-table__time doc-table__time--accent">
                      {formatTime12Hour(member.callTime)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="doc-footer">
        <span>Prepared with Pauly Jr. Pictures</span>
      </footer>
    </article>
  );
}
