
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface RecentQuestion {
  question: string;
  technology: string;
  difficulty: string;
  status: string;
}

@Component({
  selector: 'app-interview-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {

  constructor(private router: Router) {}

  metrics = [
    { label: 'Total Questions', value: 0, icon: '❓' },
    { label: 'Technologies', value: 0, icon: '💻' },
    { label: 'Topics', value: 0, icon: '📚' },
    { label: 'Published', value: 0, icon: '✓' },
    { label: 'Draft', value: 0, icon: '📝' }
  ];

  technologies = [
    { name: 'Java', percentage: 28 },
    { name: 'Spring Boot', percentage: 18 },
    { name: 'Angular', percentage: 14 },
    { name: 'Microservices', percentage: 12 },
    { name: 'SQL', percentage: 10 },
    { name: 'Others', percentage: 18 }
  ];

  recentQuestions: RecentQuestion[] = [
    {
      question: 'What is HashMap in Java?',
      technology: 'Java',
      difficulty: 'Beginner',
      status: 'Published'
    },
    {
      question: 'Difference between Runnable and Callable?',
      technology: 'Java',
      difficulty: 'Intermediate',
      status: 'Published'
    },
    {
      question: 'Explain Java Memory Model.',
      technology: 'Java',
      difficulty: 'Advanced',
      status: 'Draft'
    },
    {
      question: 'What is Dependency Injection?',
      technology: 'Spring Boot',
      difficulty: 'Intermediate',
      status: 'Published'
    }
  ];

  selectedPeriod = 'Last 30 Days';

  onViewQuestions(): void {
    // Connect to the Question Bank route in the next step.
  }
  onCreateQuestion(): void {
  this.router.navigate(['/tutor/dashboard/interview-prep/create']);
}
}
