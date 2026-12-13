import { useState } from 'react';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { formatShootDate, formatTime12Hour } from '../lib/formatters';
import { validateShootDetails, type ShootDetailsField } from '../lib/validation';
import type { ShootDetailsPatch } from '../hooks/useCallSheet';

type ShootDetailsFormProps = {
  shootDate: string;
  location: string;
  generalCallTime: string;
  onChange: (patch: ShootDetailsPatch) => void;
};

export function ShootDetailsForm({
  shootDate,
  location,
  generalCallTime,
  onChange,
}: ShootDetailsFormProps) {
  const [touched, setTouched] = useState<
    Partial<Record<ShootDetailsField, boolean>>
  >({});

  const { errors } = validateShootDetails({
    shootDate,
    location,
    generalCallTime,
  });

  const formattedDate = formatShootDate(shootDate);
  const formattedCallTime = formatTime12Hour(generalCallTime);

  const markTouched = (field: ShootDetailsField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  return (
    <section className="editor-section" aria-labelledby="shoot-details-heading">
      <div className="editor-section__header">
        <div className="editor-section__title-group">
          <h2 id="shoot-details-heading" className="editor-section__title">
            Shoot Details
          </h2>
          <p className="editor-section__subtitle">
            Date, filming location, and crew reporting time.
          </p>
        </div>
      </div>

      <div className="form-grid form-grid--shoot">
        <div className="field">
          <label htmlFor="shoot-date" className="field__label">
            <CalendarDays size={14} aria-hidden="true" />
            <span>Shoot date</span>
          </label>
          <input
            id="shoot-date"
            type="date"
            className={`input ${
              touched.shootDate && errors.shootDate ? 'input--error' : ''
            }`}
            value={shootDate}
            onChange={(event) => onChange({ shootDate: event.target.value })}
            onBlur={() => markTouched('shootDate')}
            aria-invalid={Boolean(touched.shootDate && errors.shootDate)}
            aria-describedby={
              touched.shootDate && errors.shootDate
                ? 'shoot-date-error'
                : formattedDate
                  ? 'shoot-date-preview'
                  : undefined
            }
          />
          {touched.shootDate && errors.shootDate ? (
            <p id="shoot-date-error" className="field__error" role="alert">
              {errors.shootDate}
            </p>
          ) : formattedDate ? (
            <p id="shoot-date-preview" className="field__helper">
              {formattedDate}
            </p>
          ) : (
            <p className="field__helper field__helper--mobile-hint">
              Tap to choose shoot date
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="general-call-time" className="field__label">
            <Clock size={14} aria-hidden="true" />
            <span>General call time</span>
          </label>
          <input
            id="general-call-time"
            type="time"
            className={`input ${
              touched.generalCallTime && errors.generalCallTime
                ? 'input--error'
                : ''
            }`}
            value={generalCallTime}
            onChange={(event) =>
              onChange({ generalCallTime: event.target.value })
            }
            onBlur={() => markTouched('generalCallTime')}
            aria-invalid={Boolean(
              touched.generalCallTime && errors.generalCallTime,
            )}
            aria-describedby={
              touched.generalCallTime && errors.generalCallTime
                ? 'general-call-error'
                : formattedCallTime
                  ? 'general-call-preview'
                  : undefined
            }
          />
          {touched.generalCallTime && errors.generalCallTime ? (
            <p id="general-call-error" className="field__error" role="alert">
              {errors.generalCallTime}
            </p>
          ) : formattedCallTime ? (
            <p id="general-call-preview" className="field__helper">
              {formattedCallTime}
            </p>
          ) : (
            <p className="field__helper field__helper--mobile-hint">
              Tap to choose call time
            </p>
          )}
        </div>

        <div className="field field--full">
          <label htmlFor="shoot-location" className="field__label">
            <MapPin size={14} aria-hidden="true" />
            <span>Location</span>
          </label>
          <input
            id="shoot-location"
            type="text"
            className={`input ${
              touched.location && errors.location ? 'input--error' : ''
            }`}
            placeholder="Enter shoot location"
            value={location}
            maxLength={160}
            onChange={(event) => onChange({ location: event.target.value })}
            onBlur={() => {
              markTouched('location');
              const trimmed = location.trim();
              if (trimmed !== location) {
                onChange({ location: trimmed });
              }
            }}
            aria-invalid={Boolean(touched.location && errors.location)}
            aria-describedby={
              touched.location && errors.location
                ? 'shoot-location-error'
                : undefined
            }
          />
          {touched.location && errors.location ? (
            <p id="shoot-location-error" className="field__error" role="alert">
              {errors.location}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
