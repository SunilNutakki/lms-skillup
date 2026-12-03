import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.constants';

export interface MaterialSectionRequest {
  sectionId?: number;
  sectionTitle: string;
  sectionType: string;
  sectionContent: string;
  contentFormat: string;
  sequenceNo: number;
}

export interface MaterialRequest {
  moduleId: number;
  materialName: string;
  materialType: string;
  sequenceNo: number;
  sections: MaterialSectionRequest[];
}

export interface MaterialSection {
  sectionId: number;
  sectionTitle: string;
  sectionType: string;
  sectionContent: string;
  contentFormat: string;
  sequenceNo: number;
  isActive: boolean;
}

export interface MaterialResponse extends MaterialRequest {
  materialId: number;
  materialCode: string;
  status: string;
  createdAt?: string;
  sections: MaterialSection[];
}

@Injectable({ providedIn: 'root' })
export class MaterialService {
  private readonly apiUrl = `${API_BASE_URL}/materials`;

  constructor(private readonly http: HttpClient) {}

  createMaterial(payload: MaterialRequest): Observable<MaterialResponse> {
    return this.http.post<MaterialResponse>(this.apiUrl, payload);
  }

  updateMaterial(materialId: number, payload: MaterialRequest): Observable<MaterialResponse> {
    return this.http.put<MaterialResponse>(`${this.apiUrl}/${materialId}`, payload);
  }

  getMaterialById(materialId: number): Observable<MaterialResponse> {
    return this.http.get<MaterialResponse>(`${this.apiUrl}/${materialId}`);
  }

  getMaterialsByModuleId(moduleId: number): Observable<MaterialResponse[]> {
    return this.http.get<MaterialResponse[]>(`${this.apiUrl}/module/${moduleId}`);
  }
}
