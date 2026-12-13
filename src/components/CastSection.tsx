import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, UserPlus } from 'lucide-react';
import { formatTime12Hour } from '../lib/formatters';
import { validateCastInput, type CastField } from '../lib/validation';
import type { CastMember, ValidationErrors } from '../types';
import { EmptyState } from './EmptyState';

type CastFormValues = {
  name: string;
  character: string;
  callTime: string;
};

const EMPTY_FORM: CastFormValues = {
  name: '',
  character: '',
  callTime: '',
};

type CastFormProps = {
  mode: 'add' | 'edit';
  initialValues: CastFormValues;
  onSave: (values: CastFormValues) => void;
  onCancel: () => void;
};

function CastForm({ mode, initialValues, onSave, onCancel }: CastFormProps) {
  const [values, setValues] = useState<CastFormValues>(initialValues);
  const [errors, setErrors] = useState<ValidationErrors<CastField>>({});
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  const updateField = (field: CastField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateCastInput(values);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    onSave(result.values);
  };

  return (
    <form className="inline-form" onSubmit={handleSubmit} noValidate>
      <div className="inline-form__header">
        <span className="inline-form__title">
          {mode === 'add' ? 'New Cast Member' : 'Edit Cast Member'}
        </span>
      </div>

      <div className="form-grid form-grid--cast">
        <div className="field">
          <label htmlFor={`cast-name-${mode}`} className="field__label">
            Name
          </label>
          <input
            ref={nameInputRef}
            id={`cast-name-${mode}`}
            type="text"
            className={`input ${errors.name ? 'input--error' : ''}`}
            placeholder="e.g. Arjun Menon"
            maxLength={100}
            value={values.name}
            onChange={(event) => updateField('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name ? (
            <p className="field__error" role="alert">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor={`cast-character-${mode}`} className="field__label">
            Character
          </label>
          <input
            id={`cast-character-${mode}`}
            type="text"
            className={`input ${errors.character ? 'input--error' : ''}`}
            placeholder="e.g. Rahul"
            maxLength={100}
            value={values.character}
            onChange={(event) => updateField('character', event.target.value)}
            aria-invalid={Boolean(errors.character)}
          />
          {errors.character ? (
            <p className="field__error" role="alert">
              {errors.character}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor={`cast-call-time-${mode}`} className="field__label">
            Call time
          </label>
          <input
            id={`cast-call-time-${mode}`}
            type="time"
            className={`input ${errors.callTime ? 'input--error' : ''}`}
            value={values.callTime}
            onChange={(event) => updateField('callTime', event.target.value)}
            aria-invalid={Boolean(errors.callTime)}
          />
          {errors.callTime ? (
            <p className="field__error" role="alert">
              {errors.callTime}
            </p>
          ) : null}
        </div>
      </div>

      <div className="inline-form__actions">
        <button type="button" className="btn btn--secondary btn--sm" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary btn--sm">
          Save
        </button>
      </div>
    </form>
  );
}

type CastSectionProps = {
  cast: CastMember[];
  onAdd: (member: Omit<CastMember, 'id'>) => void;
  onUpdate: (id: string, member: Omit<CastMember, 'id'>) => void;
  onDelete: (id: string) => void;
};

export function CastSection({
  cast,
  onAdd,
  onUpdate,
  onDelete,
}: CastSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openAddForm = () => {
    setEditingId(null);
    setConfirmDeleteId(null);
    setIsAdding(true);
  };

  return (
    <section className="editor-section" aria-labelledby="cast-call-times-heading">
      <div className="editor-section__header">
        <div className="editor-section__title-group">
          <div className="editor-section__heading-row">
            <h2 id="cast-call-times-heading" className="editor-section__title">
              Cast &amp; Call Times
            </h2>
            <span className="count-pill">{cast.length}</span>
          </div>
          <p className="editor-section__subtitle">
            Automatically ordered by individual reporting time.
          </p>
        </div>

        {!isAdding ? (
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={openAddForm}
          >
            <Plus size={15} aria-hidden="true" />
            <span>Add Cast Member</span>
          </button>
        ) : null}
      </div>

      {isAdding ? (
        <CastForm
          mode="add"
          initialValues={EMPTY_FORM}
          onSave={(values) => {
            onAdd(values);
            setIsAdding(false);
          }}
          onCancel={() => setIsAdding(false)}
        />
      ) : null}

      {cast.length === 0 && !isAdding ? (
        <EmptyState
          variant="editor"
          message="No cast members added yet."
          hint="Add actors and their individual reporting times."
          action={
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={openAddForm}
            >
              <UserPlus size={14} aria-hidden="true" />
              <span>Add Cast Member</span>
            </button>
          }
        />
      ) : null}

      {cast.length > 0 ? (
        <ul className="item-list">
          {cast.map((member) => {
            if (editingId === member.id) {
              return (
                <li key={member.id} className="item-list__edit-slot">
                  <CastForm
                    mode="edit"
                    initialValues={{
                      name: member.name,
                      character: member.character,
                      callTime: member.callTime,
                    }}
                    onSave={(values) => {
                      onUpdate(member.id, values);
                      setEditingId(null);
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                </li>
              );
            }

            const isConfirmingDelete = confirmDeleteId === member.id;

            return (
              <li key={member.id} className="item-card">
                <div className="item-card__main">
                  <div className="item-card__meta">
                    <span className="time-tag time-tag--accent">
                      {formatTime12Hour(member.callTime)}
                    </span>
                    <span className="character-tag">as {member.character}</span>
                  </div>
                  <p className="item-card__title">{member.name}</p>
                </div>

                {isConfirmingDelete ? (
                  <div className="item-card__confirm" role="group" aria-label={`Confirm deleting ${member.name}`}>
                    <span className="item-card__confirm-label">Remove?</span>
                    <button
                      type="button"
                      className="btn btn--secondary btn--xs"
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn btn--danger btn--xs"
                      onClick={() => {
                        onDelete(member.id);
                        setConfirmDeleteId(null);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <div className="item-card__actions">
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => {
                        setIsAdding(false);
                        setConfirmDeleteId(null);
                        setEditingId(member.id);
                      }}
                      aria-label={`Edit ${member.name}`}
                      title="Edit cast member"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-button icon-button--danger"
                      onClick={() => {
                        setEditingId(null);
                        setConfirmDeleteId(member.id);
                      }}
                      aria-label={`Delete ${member.name}`}
                      title="Delete cast member"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
