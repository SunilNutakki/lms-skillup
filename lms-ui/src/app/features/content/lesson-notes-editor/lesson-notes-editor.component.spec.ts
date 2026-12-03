import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LessonNotesEditorComponent } from './lesson-notes-editor.component';

describe('LessonNotesEditorComponent', () => {
  let component: LessonNotesEditorComponent;
  let fixture: ComponentFixture<LessonNotesEditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LessonNotesEditorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LessonNotesEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
