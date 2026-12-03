
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-question-form',
  standalone: true,
  imports: [CommonModule, FormsModule,ToastModule],
  templateUrl: './question-form.component.html',
  styleUrl: './question-form.component.scss',
    providers: [MessageService]
})
export class QuestionFormComponent {

  technologies = [
    'Java',
    'Spring Boot',
    'Microservices',
    'Angular',
    'JavaScript',
    'SQL',
    'Hibernate'
  ];

  difficulties = [
    'Beginner',
    'Intermediate',
    'Advanced'
  ];

  

 
question = {
  technology: '',
  topic: '',
  title: '',
  description: '',
  difficulty: 'Beginner',
  expectedAnswer: '',
  explanation: '',
  codeExample: '',
  timeComplexity: '',
  spaceComplexity: '',
  marks: 5,
  negativeMarks: 0,
  active: true
};


 

  cancel(): void {
    this.router.navigate(['/tutor/dashboard/interview-prep/dashboard']);
  }
validateQuestion(): boolean {
  if (!this.question.technology.trim()) {
    this.showToast('warn', 'Validation', 'Please select a technology.');
    return false;
  }

  if (!this.question.topic.trim()) {
    this.showToast('warn', 'Validation', 'Please enter a topic.');
    return false;
  }

  if (!this.question.title.trim()) {
    this.showToast('warn', 'Validation', 'Please enter a question title.');
    return false;
  }

  if (!this.question.expectedAnswer.trim()) {
    this.showToast('warn', 'Validation', 'Please enter the expected answer.');
    return false;
  }

  return true;
}

showToast(
  severity: 'success' | 'info' | 'warn' | 'error',
  summary: string,
  detail: string
): void {
  this.messageService.add({
    severity,
    summary,
    detail,
    life: 3000
  });
}

saveAsDraft(): void {
  if (!this.validateQuestion()) {
    return;
  }

  this.showToast(
    'success',
    'Validation Successful',
    'Draft API integration is pending.'
  );
}

publishQuestion(): void {
  if (!this.validateQuestion()) {
    return;
  }

  this.showToast(
    'success',
    'Validation Successful',
    'Publish API integration is pending.'
  );
}
  constructor(private router: Router,private messageService: MessageService) {}
}
