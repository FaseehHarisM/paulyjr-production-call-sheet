import { useCallback, useEffect, useMemo, useState } from 'react';
import { sortCast, sortScenes } from '../lib/sorting';
import {
  clearDraftStorage,
  createEmptyCallSheet,
  createExampleCallSheet,
  createId,
  loadDraft,
  saveDraft,
} from '../lib/storage';
import type { CallSheet, CastMember, Scene } from '../types';

export type ShootDetailsPatch = Partial<
  Pick<CallSheet, 'shootDate' | 'location' | 'generalCallTime'>
>;

export function useCallSheet() {
  const [initialLoad] = useState(() => loadDraft());
  const [callSheet, setCallSheet] = useState<CallSheet>(initialLoad.callSheet);
  const [storageAvailable] = useState<boolean>(initialLoad.storageAvailable);
  const [recoveredFromCorruptStorage] = useState<boolean>(
    initialLoad.recoveredFromError,
  );

  useEffect(() => {
    saveDraft(callSheet);
  }, [callSheet]);

  const sortedScenes = useMemo(
    () => sortScenes(callSheet.scenes),
    [callSheet.scenes],
  );

  const sortedCast = useMemo(
    () => sortCast(callSheet.cast),
    [callSheet.cast],
  );

  const hasContent = useMemo(
    () =>
      callSheet.shootDate.trim().length > 0 ||
      callSheet.location.trim().length > 0 ||
      callSheet.generalCallTime.trim().length > 0 ||
      callSheet.scenes.length > 0 ||
      callSheet.cast.length > 0,
    [callSheet],
  );

  const updateShootDetails = useCallback((patch: ShootDetailsPatch) => {
    setCallSheet((prev) => ({
      ...prev,
      ...patch,
    }));
  }, []);

  const addScene = useCallback((input: Omit<Scene, 'id'>) => {
    const newScene: Scene = {
      id: createId('scene'),
      sceneNumber: input.sceneNumber.trim(),
      description: input.description.trim(),
      time: input.time.trim(),
    };

    setCallSheet((prev) => ({
      ...prev,
      scenes: [...prev.scenes, newScene],
    }));
  }, []);

  const updateScene = useCallback((id: string, input: Omit<Scene, 'id'>) => {
    setCallSheet((prev) => ({
      ...prev,
      scenes: prev.scenes.map((scene) =>
        scene.id === id
          ? {
              ...scene,
              sceneNumber: input.sceneNumber.trim(),
              description: input.description.trim(),
              time: input.time.trim(),
            }
          : scene,
      ),
    }));
  }, []);

  const deleteScene = useCallback((id: string) => {
    setCallSheet((prev) => ({
      ...prev,
      scenes: prev.scenes.filter((scene) => scene.id !== id),
    }));
  }, []);

  const addCastMember = useCallback((input: Omit<CastMember, 'id'>) => {
    const newMember: CastMember = {
      id: createId('cast'),
      name: input.name.trim(),
      character: input.character.trim(),
      callTime: input.callTime.trim(),
    };

    setCallSheet((prev) => ({
      ...prev,
      cast: [...prev.cast, newMember],
    }));
  }, []);

  const updateCastMember = useCallback(
    (id: string, input: Omit<CastMember, 'id'>) => {
      setCallSheet((prev) => ({
        ...prev,
        cast: prev.cast.map((member) =>
          member.id === id
            ? {
                ...member,
                name: input.name.trim(),
                character: input.character.trim(),
                callTime: input.callTime.trim(),
              }
            : member,
        ),
      }));
    },
    [],
  );

  const deleteCastMember = useCallback((id: string) => {
    setCallSheet((prev) => ({
      ...prev,
      cast: prev.cast.filter((member) => member.id !== id),
    }));
  }, []);

  const loadExample = useCallback(() => {
    setCallSheet(createExampleCallSheet());
  }, []);

  const clearDraft = useCallback(() => {
    clearDraftStorage();
    setCallSheet(createEmptyCallSheet());
  }, []);

  return {
    callSheet,
    sortedScenes,
    sortedCast,
    hasContent,
    storageAvailable,
    recoveredFromCorruptStorage,
    updateShootDetails,
    addScene,
    updateScene,
    deleteScene,
    addCastMember,
    updateCastMember,
    deleteCastMember,
    loadExample,
    clearDraft,
  };
}
