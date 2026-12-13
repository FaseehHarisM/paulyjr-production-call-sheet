import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Clapperboard, Pencil, Plus, Trash2 } from 'lucide-react';
import { formatTime12Hour } from '../lib/formatters';
import { validateSceneInput, type SceneField } from '../lib/validation';
import type { Scene, ValidationErrors } from '../types';
import { EmptyState } from './EmptyState';

type SceneFormValues = {
  sceneNumber: string;
  description: string;
  time: string;
};

const EMPTY_FORM: SceneFormValues = {
  sceneNumber: '',
  description: '',
  time: '',
};

type SceneFormProps = {
  mode: 'add' | 'edit';
  initialValues: SceneFormValues;
  onSave: (values: SceneFormValues) => void;
  onCancel: () => void;
};

function SceneForm({ mode, initialValues, onSave, onCancel }: SceneFormProps) {
  const [values, setValues] = useState<SceneFormValues>(initialValues);
  const [errors, setErrors] = useState<ValidationErrors<SceneField>>({});
  const numberInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    numberInputRef.current?.focus();
  }, []);

  const updateField = (field: SceneField, value: string) => {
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
    const result = validateSceneInput(values);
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
          {mode === 'add' ? 'New Scene' : 'Edit Scene'}
        </span>
      </div>

      <div className="form-grid form-grid--scene">
        <div className="field">
          <label htmlFor={`scene-number-${mode}`} className="field__label">
            Scene number
          </label>
          <input
            ref={numberInputRef}
            id={`scene-number-${mode}`}
            type="text"
            className={`input ${errors.sceneNumber ? 'input--error' : ''}`}
            placeholder="e.g. 01 or 03A"
            maxLength={16}
            value={values.sceneNumber}
            onChange={(event) => updateField('sceneNumber', event.target.value)}
            aria-invalid={Boolean(errors.sceneNumber)}
          />
          {errors.sceneNumber ? (
            <p className="field__error" role="alert">
              {errors.sceneNumber}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor={`scene-time-${mode}`} className="field__label">
            Scheduled time
          </label>
          <input
            id={`scene-time-${mode}`}
            type="time"
            className={`input ${errors.time ? 'input--error' : ''}`}
            value={values.time}
            onChange={(event) => updateField('time', event.target.value)}
            aria-invalid={Boolean(errors.time)}
          />
          {errors.time ? (
            <p className="field__error" role="alert">
              {errors.time}
            </p>
          ) : null}
        </div>

        <div className="field field--full">
          <label htmlFor={`scene-desc-${mode}`} className="field__label">
            Description
          </label>
          <input
            id={`scene-desc-${mode}`}
            type="text"
            className={`input ${errors.description ? 'input--error' : ''}`}
            placeholder="Main character enters the cafe and meets his friend."
            maxLength={240}
            value={values.description}
            onChange={(event) => updateField('description', event.target.value)}
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description ? (
            <p className="field__error" role="alert">
              {errors.description}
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

type SceneSectionProps = {
  scenes: Scene[];
  onAdd: (scene: Omit<Scene, 'id'>) => void;
  onUpdate: (id: string, scene: Omit<Scene, 'id'>) => void;
  onDelete: (id: string) => void;
};

export function SceneSection({
  scenes,
  onAdd,
  onUpdate,
  onDelete,
}: SceneSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openAddForm = () => {
    setEditingId(null);
    setConfirmDeleteId(null);
    setIsAdding(true);
  };

  return (
    <section className="editor-section" aria-labelledby="scene-schedule-heading">
      <div className="editor-section__header">
        <div className="editor-section__title-group">
          <div className="editor-section__heading-row">
            <h2 id="scene-schedule-heading" className="editor-section__title">
              Scene Schedule
            </h2>
            <span className="count-pill">{scenes.length}</span>
          </div>
          <p className="editor-section__subtitle">
            Automatically ordered chronologically by scheduled time.
          </p>
        </div>

        {!isAdding ? (
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={openAddForm}
          >
            <Plus size={15} aria-hidden="true" />
            <span>Add Scene</span>
          </button>
        ) : null}
      </div>

      {isAdding ? (
        <SceneForm
          mode="add"
          initialValues={EMPTY_FORM}
          onSave={(values) => {
            onAdd(values);
            setIsAdding(false);
          }}
          onCancel={() => setIsAdding(false)}
        />
      ) : null}

      {scenes.length === 0 && !isAdding ? (
        <EmptyState
          variant="editor"
          message="No scenes added yet."
          hint="Add scenes in any order—they sort automatically by scheduled time."
          action={
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={openAddForm}
            >
              <Clapperboard size={14} aria-hidden="true" />
              <span>Add Scene</span>
            </button>
          }
        />
      ) : null}

      {scenes.length > 0 ? (
        <ul className="item-list">
          {scenes.map((scene) => {
            if (editingId === scene.id) {
              return (
                <li key={scene.id} className="item-list__edit-slot">
                  <SceneForm
                    mode="edit"
                    initialValues={{
                      sceneNumber: scene.sceneNumber,
                      description: scene.description,
                      time: scene.time,
                    }}
                    onSave={(values) => {
                      onUpdate(scene.id, values);
                      setEditingId(null);
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                </li>
              );
            }

            const isConfirmingDelete = confirmDeleteId === scene.id;

            return (
              <li key={scene.id} className="item-card">
                <div className="item-card__main">
                  <div className="item-card__meta">
                    <span className="scene-badge">SC {scene.sceneNumber}</span>
                    <span className="time-tag">
                      {formatTime12Hour(scene.time)}
                    </span>
                  </div>
                  <p className="item-card__title">{scene.description}</p>
                </div>

                {isConfirmingDelete ? (
                  <div className="item-card__confirm" role="group" aria-label={`Confirm deleting scene ${scene.sceneNumber}`}>
                    <span className="item-card__confirm-label">Delete scene?</span>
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
                        onDelete(scene.id);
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
                        setEditingId(scene.id);
                      }}
                      aria-label={`Edit scene ${scene.sceneNumber}`}
                      title="Edit scene"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-button icon-button--danger"
                      onClick={() => {
                        setEditingId(null);
                        setConfirmDeleteId(scene.id);
                      }}
                      aria-label={`Delete scene ${scene.sceneNumber}`}
                      title="Delete scene"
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
