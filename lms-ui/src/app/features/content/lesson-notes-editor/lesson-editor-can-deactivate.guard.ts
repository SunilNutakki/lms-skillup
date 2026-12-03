import { CanDeactivateFn } from '@angular/router';

interface LessonEditorCanDeactivate {
  canDeactivate(): boolean;
}

export const lessonEditorCanDeactivateGuard: CanDeactivateFn<LessonEditorCanDeactivate> = component =>
  component.canDeactivate();
