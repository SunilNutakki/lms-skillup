
import { CommonModule } from '@angular/common';
import { Component, DoCheck, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModuleService } from '../../../core/services/module.service';
import { MaterialRequest, MaterialResponse, MaterialService } from '../../../core/services/material.service';

interface CourseOption {
  courseId: string | number;
  courseName: string;
}

interface ModuleOption {
  moduleId: string | number;
  courseId: string | number;
  moduleCode?: string;
  moduleName: string;
  description?: string;
  displayOrder?: number;
  sequenceNo?: number;
  status?: string;
}

type ContentBlockType =
  | 'H1'
  | 'H2'
  | 'PARAGRAPH'
  | 'BULLET_LIST'
  | 'NUMBERED_LIST'
  | 'CODE'
  | 'TABLE'
  | 'IMAGE'
  | 'NOTE'
  | 'TIP'
  | 'TAKEAWAYS'
  | 'QUOTE';

interface ContentBlock {
  id: number;
  sectionId?: number;
  type: ContentBlockType;
  title: string;
  content: string;
  language?: string;
}

interface BlockOption {
  type: ContentBlockType;
  label: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-lesson-notes-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lesson-notes-editor.component.html',
  styleUrl: './lesson-notes-editor.component.scss'
})
export class LessonNotesEditorComponent implements OnInit, DoCheck {

  constructor(
    private moduleService: ModuleService,
    private materialService: MaterialService
  ) {}

  lessonTitle = '';
  materialType = 'STRUCTURED_NOTES';
  courses: CourseOption[] = [];
  modules: ModuleOption[] = [];
  selectedCourseId: string | number | null = null;
  selectedModuleId: string | number | null = null;
  loadingCourses = false;
  loadingModules = false;
  previewOpen = false;
  previewDevice: 'desktop' | 'mobile' = 'desktop';
  previewFullScreen = false;
  draggingBlockIndex: number | null = null;
  dropTargetIndex: number | null = null;

  statusMessage = '';
  statusType: 'success' | 'info' = 'success';

  private nextBlockId = 1;
  private readonly historyLimit = 60;
  private history: string[] = [];
  private historyIndex = -1;
  private lastHistorySnapshot = '';
  private savedStateSnapshot = '';
  private lastSavedAt = '';
  private activeCourseId: string | number | null = null;
  private activeModuleId: string | number | null = null;
  private activeMaterialId: number | null = null;
  private activeMaterialSequenceNo = 1;
  savingMaterial = false;

  ngOnInit(): void {
    this.resetHistory();
    this.savedStateSnapshot = this.editorStateSnapshot();
    this.loadCourses();
  }

  ngDoCheck(): void {
    this.captureHistory();
  }

  get canUndo(): boolean {
    return this.historyIndex > 0;
  }

  get canRedo(): boolean {
    return this.historyIndex >= 0 && this.historyIndex < this.history.length - 1;
  }

  get hasUnsavedChanges(): boolean {
    return this.editorStateSnapshot() !== this.savedStateSnapshot;
  }

  get savedText(): string {
    if (this.hasUnsavedChanges) return 'Unsaved changes';
    if (!this.lastSavedAt) return 'Not saved yet';
    return `Saved ${new Date(this.lastSavedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  }

  get selectedCourse(): CourseOption | undefined {
    return this.courses.find(course => String(course.courseId) === String(this.selectedCourseId));
  }

  get selectedModule(): ModuleOption | undefined {
    return this.modules.find(module => String(module.moduleId) === String(this.selectedModuleId));
  }

  onCourseChange(courseId: string | number | null): void {
    if (String(courseId) === String(this.activeCourseId)) return;
    if (!this.confirmDiscardUnsavedChanges()) {
      this.selectedCourseId = this.activeCourseId;
      return;
    }

    this.activeCourseId = courseId;
    this.selectedCourseId = courseId;
    this.activeModuleId = null;
    this.selectedModuleId = null;
    this.activeMaterialId = null;
    this.modules = [];
    this.loadingModules = false;
    this.clearLessonForNewModule();

    if (courseId === null || courseId === '') return;

    const requestedCourseId = courseId;
    this.loadingModules = true;
    this.moduleService.getModulesByCourse(courseId).subscribe({
      next: modules => {
        if (String(this.activeCourseId) !== String(requestedCourseId)) return;
        this.modules = Array.isArray(modules) ? modules : [];
        this.loadingModules = false;
      },
      error: error => {
        if (String(this.activeCourseId) !== String(requestedCourseId)) return;
        console.error('Unable to load modules for the selected course:', error);
        this.modules = [];
        this.loadingModules = false;
      }
    });
  }

  onModuleChange(moduleId: string | number | null): void {
    if (String(moduleId) === String(this.activeModuleId)) return;
    if (!this.confirmDiscardUnsavedChanges()) {
      this.selectedModuleId = this.activeModuleId;
      return;
    }

    this.activeModuleId = moduleId;
    this.selectedModuleId = moduleId;
    this.loadModuleMaterials();
  }

  private loadCourses(): void {
    this.loadingCourses = true;
    this.moduleService.getCourses().subscribe({
      next: (courses: any) => {
        this.courses = Array.isArray(courses) ? courses : [];
        this.loadingCourses = false;
      },
      error: error => {
        console.error('Unable to load courses for lesson preparation:', error);
        this.courses = [];
        this.loadingCourses = false;
      }
    });
  }

  readonly blockOptions: BlockOption[] = [
    { type: 'H1', label: 'Heading', description: 'Main Title', icon: 'pi pi-heading' },
    { type: 'H2', label: 'Sub Heading', description: 'Section Title', icon: 'pi pi-bookmark' },
    { type: 'PARAGRAPH', label: 'Paragraph', description: 'Text Content', icon: 'pi pi-align-left' },
    { type: 'BULLET_LIST', label: 'Bullet List', description: 'Key Points', icon: 'pi pi-list' },
    { type: 'NUMBERED_LIST', label: 'Numbered List', description: 'Steps', icon: 'pi pi-sort-numeric-down' },
    { type: 'CODE', label: 'Code Block', description: 'Syntax Highlighting', icon: 'pi pi-code' },
    { type: 'TABLE', label: 'Table', description: 'Compare / Structured Data', icon: 'pi pi-table' },
    { type: 'IMAGE', label: 'Image', description: 'Diagram / Illustration', icon: 'pi pi-image' },
    { type: 'NOTE', label: 'Note / Info', description: 'Important Information', icon: 'pi pi-info-circle' },
    { type: 'TIP', label: 'Tip', description: 'Best Practice / Suggestion', icon: 'pi pi-lightbulb' },
    { type: 'TAKEAWAYS', label: 'Key Takeaways', description: 'Summary Points', icon: 'pi pi-star' },
    { type: 'QUOTE', label: 'Quote', description: 'Definition / Highlight', icon: 'pi pi-quote-left' }
  ];

  blocks: ContentBlock[] = [];

  addBlock(option: BlockOption): void {
    const newBlock: ContentBlock = {
      id: this.nextBlockId++,
      type: option.type,
      title: '',
      content: '',
      language: option.type === 'CODE' ? 'java' : undefined
    };

    this.blocks.push(newBlock);
    this.statusMessage = `${option.label} block added`;
    this.statusType = 'info';
  }

  updateBlockTitle(block: ContentBlock, value: string): void {
    block.title = value;
  }

  updateBlockContent(block: ContentBlock, value: string): void {
    block.content = value;
  }

  moveBlock(index: number, direction: -1 | 1): void {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= this.blocks.length) {
      return;
    }

    const current = this.blocks[index];
    this.blocks[index] = this.blocks[targetIndex];
    this.blocks[targetIndex] = current;
  }

  duplicateBlock(index: number): void {
    const original = this.blocks[index];

    const duplicate: ContentBlock = {
      ...original,
      id: this.nextBlockId++,
      title: original.title ? `${original.title} (Copy)` : ''
    };

    this.blocks.splice(index + 1, 0, duplicate);
    this.statusMessage = 'Content block duplicated';
    this.statusType = 'info';
  }

  deleteBlock(index: number): void {
    this.blocks.splice(index, 1);
    this.statusMessage = 'Content block deleted';
    this.statusType = 'info';
  }

  undo(): void {
    if (!this.canUndo) return;
    this.historyIndex--;
    this.restoreHistorySnapshot(this.history[this.historyIndex]);
  }

  redo(): void {
    if (!this.canRedo) return;
    this.historyIndex++;
    this.restoreHistorySnapshot(this.history[this.historyIndex]);
  }

  onBlockDragStart(index: number, event: DragEvent): void {
    this.draggingBlockIndex = index;
    event.dataTransfer?.setData('text/plain', String(index));
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  onBlockDragOver(index: number, event: DragEvent): void {
    event.preventDefault();
    this.dropTargetIndex = index;
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  }

  onBlockDrop(targetIndex: number, event: DragEvent): void {
    event.preventDefault();
    const sourceValue = event.dataTransfer?.getData('text/plain');
    const sourceIndex = sourceValue ? Number(sourceValue) : this.draggingBlockIndex;

    if (sourceIndex !== null && sourceIndex !== undefined && Number.isInteger(sourceIndex) &&
        sourceIndex >= 0 && sourceIndex < this.blocks.length && sourceIndex !== targetIndex) {
      const [block] = this.blocks.splice(sourceIndex, 1);
      this.blocks.splice(targetIndex, 0, block);
    }

    this.finishBlockDrag();
  }

  finishBlockDrag(): void {
    this.draggingBlockIndex = null;
    this.dropTargetIndex = null;
  }

  saveAsDraft(): void {
    if (!this.selectedCourseId || !this.selectedModuleId) {
      this.statusMessage = 'Select a course and module before saving this lesson.';
      this.statusType = 'info';
      return;
    }

    if (!this.lessonTitle.trim()) {
      this.statusMessage = 'Lesson title is required.';
      this.statusType = 'info';
      return;
    }

    if (this.blocks.length === 0) {
      this.statusMessage = 'Add at least one content block before saving this lesson.';
      this.statusType = 'info';
      return;
    }

    const payload = this.getLessonPayload();
    this.savingMaterial = true;
    const saveRequest = this.activeMaterialId === null
      ? this.materialService.createMaterial(payload)
      : this.materialService.updateMaterial(this.activeMaterialId, payload);

    saveRequest.subscribe({
      next: material => {
        this.activeMaterialId = material.materialId;
        this.activeMaterialSequenceNo = material.sequenceNo;
        const savedAt = new Date().toISOString();
        this.saveLocalDraft(savedAt);
        this.lastSavedAt = savedAt;
        this.savedStateSnapshot = this.editorStateSnapshot();
        this.statusMessage = 'Draft saved to the server.';
        this.statusType = 'success';
        this.savingMaterial = false;
      },
      error: error => {
        console.error('Unable to save lesson notes to the server:', error);
        const savedLocally = this.saveLocalDraft();
        this.statusMessage = savedLocally
          ? 'Could not save to the server. A local draft was saved instead.'
          : 'Could not save the draft. Check the server connection and browser storage.';
        this.statusType = 'info';
        this.savingMaterial = false;
      }
    });
  }

  previewLesson(): void {
    this.previewOpen = true;
  }

  closePreview(): void {
    this.previewOpen = false;
    this.previewFullScreen = false;
    this.previewDevice = 'desktop';
  }

  togglePreviewDevice(): void {
    this.previewDevice = this.previewDevice === 'desktop' ? 'mobile' : 'desktop';
  }

  togglePreviewFullScreen(): void {
    this.previewFullScreen = !this.previewFullScreen;
  }

  publishLesson(): void {
    if (!this.selectedCourseId || !this.selectedModuleId) {
      this.statusMessage = 'Select a course and module before publishing this lesson.';
      this.statusType = 'info';
      return;
    }

    if (!this.lessonTitle.trim()) {
      this.statusMessage = 'Lesson title is required';
      this.statusType = 'info';
      return;
    }

    this.statusMessage = 'Publishing is not available yet. Save this lesson as a draft first.';
    this.statusType = 'info';
  }

  canDeactivate(): boolean {
    return !this.hasUnsavedChanges || typeof window === 'undefined' || window.confirm('You have unsaved lesson changes. Leave this page and discard them?');
  }

  @HostListener('window:beforeunload', ['$event'])
  protectBrowserExit(event: BeforeUnloadEvent): void {
    if (!this.hasUnsavedChanges) return;
    event.preventDefault();
    event.returnValue = '';
  }

  @HostListener('window:keydown', ['$event'])
  handleHistoryShortcut(event: KeyboardEvent): void {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;

    const key = event.key.toLowerCase();
    if (key === 'z' && event.shiftKey && this.canRedo) {
      event.preventDefault();
      this.redo();
    } else if (key === 'y' && this.canRedo) {
      event.preventDefault();
      this.redo();
    } else if (key === 'z' && !event.shiftKey && this.canUndo) {
      event.preventDefault();
      this.undo();
    }
  }

  getLessonPayload(): MaterialRequest {
    return {
      moduleId: Number(this.selectedModuleId),
      materialName: this.lessonTitle.trim(),
      materialType: 'NOTES',
      sequenceNo: this.activeMaterialSequenceNo,
      sections: this.blocks.map((block, index) => ({
        ...(block.sectionId ? { sectionId: block.sectionId } : {}),
        sectionTitle: block.title.trim() || `${block.type} ${index + 1}`,
        sectionType: block.type,
        sectionContent: this.convertBlockToMarkdown(block),
        contentFormat: 'MARKDOWN',
        sequenceNo: index + 1
      }))
    };
  }

  private loadModuleMaterials(): void {
    const moduleId = Number(this.selectedModuleId);
    if (!moduleId) return;

    this.clearLessonForNewModule();
    this.materialService.getMaterialsByModuleId(moduleId).subscribe({
      next: materials => {
        if (String(this.activeModuleId) !== String(moduleId)) return;

        const existingMaterial = Array.isArray(materials) ? materials[0] : undefined;
        if (existingMaterial) {
          this.loadMaterial(existingMaterial);
          return;
        }

        const nextSequenceNo = Array.isArray(materials)
          ? Math.max(0, ...materials.map(material => Number(material.sequenceNo) || 0)) + 1
          : 1;
        this.loadLocalDraft(nextSequenceNo);
      },
      error: error => {
        if (String(this.activeModuleId) !== String(moduleId)) return;
        console.error('Unable to load lesson notes for the selected module:', error);
        this.loadLocalDraft();
        this.statusMessage = 'Could not load server notes. Showing the local draft if one is available.';
        this.statusType = 'info';
      }
    });
  }

  private loadMaterial(material: MaterialResponse): void {
    this.activeMaterialId = Number(material.materialId) || null;
    this.activeMaterialSequenceNo = Number(material.sequenceNo) || 1;
    this.lessonTitle = material.materialName ?? '';
    this.materialType = 'STRUCTURED_NOTES';
    this.blocks = (material.sections ?? []).map((section, index) => this.materialSectionToBlock(section, index));
    this.nextBlockId = Math.max(0, ...this.blocks.map(block => block.id)) + 1;
    this.resetHistory();
    this.savedStateSnapshot = this.editorStateSnapshot();
    this.lastSavedAt = material.createdAt ?? '';
    this.statusMessage = 'Server notes loaded for this module.';
    this.statusType = 'success';
  }

  private materialSectionToBlock(section: MaterialResponse['sections'][number], index: number): ContentBlock {
    const knownTypes: ContentBlockType[] = [
      'H1', 'H2', 'PARAGRAPH', 'BULLET_LIST', 'NUMBERED_LIST', 'CODE', 'TABLE',
      'IMAGE', 'NOTE', 'TIP', 'TAKEAWAYS', 'QUOTE'
    ];
    const type = knownTypes.includes(section.sectionType as ContentBlockType)
      ? section.sectionType as ContentBlockType
      : 'PARAGRAPH';
    const markdown = section.sectionContent ?? '';
    let content = markdown;
    let language: string | undefined;

    switch (type) {
      case 'H1':
        content = '';
        break;
      case 'H2':
        content = markdown.replace(/^##\s+[^\r\n]*(?:\r?\n\r?\n)?/, '');
        break;
      case 'BULLET_LIST':
        content = markdown.split('\n').map(line => line.replace(/^\s*-\s?/, '')).join('\n');
        break;
      case 'NUMBERED_LIST':
        content = markdown.split('\n').map(line => line.replace(/^\s*\d+\.\s?/, '')).join('\n');
        break;
      case 'CODE': {
        const match = markdown.match(/^(?:[^\r\n]*\r?\n\r?\n)?```([^\r\n]*)\r?\n([\s\S]*?)\r?\n```$/);
        if (match) {
          language = match[1] || 'text';
          content = match[2];
        }
        break;
      }
      case 'NOTE':
        content = markdown.replace(/^>\s*\*\*Note:\*\*\s?/, '');
        break;
      case 'TIP':
        content = markdown.replace(/^>\s*\*\*Tip:\*\*\s?/, '');
        break;
      case 'TAKEAWAYS':
        content = markdown.replace(/^###\s+[^\r\n]*(?:\r?\n\r?\n)?/, '').split('\n')
          .map(line => line.replace(/^\s*-\s?/, '')).join('\n');
        break;
      case 'QUOTE':
        content = markdown.split('\n').map(line => line.replace(/^>\s?/, '')).join('\n');
        break;
      case 'IMAGE': {
        const match = markdown.match(/^!\[[^\]]*\]\((.*)\)$/);
        if (match) content = match[1];
        break;
      }
    }

    return {
      id: index + 1,
      sectionId: Number(section.sectionId) || undefined,
      type,
      title: section.sectionTitle ?? '',
      content,
      language
    };
  }

  private saveLocalDraft(savedAt = new Date().toISOString()): boolean {
    const storageKey = this.getDraftStorageKey();
    if (!storageKey || typeof window === 'undefined') return false;

    try {
      window.localStorage.setItem(storageKey, JSON.stringify({
        courseId: this.selectedCourseId,
        moduleId: this.selectedModuleId,
        materialId: this.activeMaterialId,
        sequenceNo: this.activeMaterialSequenceNo,
        lessonTitle: this.lessonTitle,
        materialType: this.materialType,
        blocks: this.blocks,
        savedAt
      }));
      this.lastSavedAt = savedAt;
      this.savedStateSnapshot = this.editorStateSnapshot();
      return true;
    } catch (error) {
      console.error('Unable to save the lesson draft locally:', error);
      return false;
    }
  }

  private convertBlockToMarkdown(block: ContentBlock): string {
    switch (block.type) {
      case 'H1':
        return `# ${block.title}`;

      case 'H2':
        return `## ${block.title}\n\n${block.content}`;

      case 'BULLET_LIST':
        return block.content
          .split('\n')
          .filter(line => line.trim())
          .map(line => `- ${line}`)
          .join('\n');

      case 'NUMBERED_LIST':
        return block.content
          .split('\n')
          .filter(line => line.trim())
          .map((line, index) => `${index + 1}. ${line}`)
          .join('\n');

      case 'CODE':
        return `${block.title}\n\n\`\`\`${block.language || 'text'}\n${block.content}\n\`\`\``;

      case 'NOTE':
        return `> **Note:** ${block.content}`;

      case 'TIP':
        return `> **Tip:** ${block.content}`;

      case 'TAKEAWAYS':
        return `### ${block.title}\n\n${block.content
          .split('\n')
          .filter(line => line.trim())
          .map(line => `- ${line}`)
          .join('\n')}`;

      case 'QUOTE':
        return `> ${block.content}`;

      case 'TABLE':
        return block.content;

      case 'IMAGE':
        return `![${block.title}](${block.content})`;

      case 'PARAGRAPH':
      default:
        return block.content;
    }
  }

  contentLines(content: string): string[] {
    return content.split('\n').map(line => line.trim()).filter(Boolean);
  }

  hasPreviewContent(): boolean {
    return !!this.lessonTitle.trim() || this.blocks.some(block => block.title.trim() || block.content.trim());
  }

  private confirmDiscardUnsavedChanges(): boolean {
    return !this.hasUnsavedChanges || window.confirm('You have unsaved lesson changes. Change course or module and discard them? Save a draft first to keep them.');
  }

  private clearLessonForNewModule(): void {
    this.lessonTitle = '';
    this.materialType = 'STRUCTURED_NOTES';
    this.blocks = [];
    this.lastSavedAt = '';
    this.activeMaterialId = null;
    this.activeMaterialSequenceNo = 1;
    this.statusMessage = '';
    this.resetHistory();
    this.savedStateSnapshot = this.editorStateSnapshot();
  }

  private loadLocalDraft(defaultSequenceNo = 1): void {
    this.clearLessonForNewModule();
    this.activeMaterialSequenceNo = defaultSequenceNo;
    const storageKey = this.getDraftStorageKey();
    if (!storageKey || typeof window === 'undefined') return;

    try {
      const storedDraft = window.localStorage.getItem(storageKey);
      if (!storedDraft) return;

      const draft = JSON.parse(storedDraft);
      this.lessonTitle = typeof draft.lessonTitle === 'string' ? draft.lessonTitle : '';
      this.materialType = typeof draft.materialType === 'string' ? draft.materialType : 'STRUCTURED_NOTES';
      this.activeMaterialId = Number(draft.materialId) || null;
      this.activeMaterialSequenceNo = Number(draft.sequenceNo) || defaultSequenceNo;
      this.blocks = Array.isArray(draft.blocks) ? draft.blocks : [];
      this.nextBlockId = Math.max(0, ...this.blocks.map(block => Number(block.id) || 0)) + 1;
      this.lastSavedAt = typeof draft.savedAt === 'string' ? draft.savedAt : '';
      this.resetHistory();
      this.savedStateSnapshot = this.editorStateSnapshot();
      this.statusMessage = 'Saved local draft loaded for this module.';
      this.statusType = 'success';
    } catch (error) {
      console.error('Unable to load the local lesson draft:', error);
      this.statusMessage = 'The saved local draft could not be read.';
      this.statusType = 'info';
    }
  }

  private getDraftStorageKey(): string | null {
    if (this.selectedCourseId === null || this.selectedModuleId === null) return null;
    return `lms.lesson-draft.${this.selectedCourseId}.${this.selectedModuleId}`;
  }

  private editorStateSnapshot(): string {
    return JSON.stringify({
      courseId: this.activeCourseId,
      moduleId: this.activeModuleId,
      lessonTitle: this.lessonTitle,
      materialType: this.materialType,
      blocks: this.blocks
    });
  }

  private historySnapshot(): string {
    return JSON.stringify({ lessonTitle: this.lessonTitle, materialType: this.materialType, blocks: this.blocks });
  }

  private captureHistory(): void {
    const snapshot = this.historySnapshot();
    if (snapshot === this.lastHistorySnapshot) return;

    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push(snapshot);
    if (this.history.length > this.historyLimit) this.history.shift();
    this.historyIndex = this.history.length - 1;
    this.lastHistorySnapshot = snapshot;
  }

  private resetHistory(): void {
    const snapshot = this.historySnapshot();
    this.history = [snapshot];
    this.historyIndex = 0;
    this.lastHistorySnapshot = snapshot;
  }

  private restoreHistorySnapshot(snapshot: string): void {
    const state = JSON.parse(snapshot);
    this.lessonTitle = state.lessonTitle;
    this.materialType = state.materialType;
    this.blocks = state.blocks;
    this.lastHistorySnapshot = snapshot;
  }

}
