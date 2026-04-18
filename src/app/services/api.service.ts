import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';

import { ApiRequestDraft, ApiResponseState, EnvironmentPreset, HeaderEntry } from '../models/api.models';
import { interpolateValue, sanitizeHeaders } from '../utils/request-utils';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private readonly http: HttpClient) {}

  sendRequest(request: ApiRequestDraft, environment: EnvironmentPreset): Observable<ApiResponseState> {
    const resolvedUrl = interpolateValue(request.url, environment.variables).trim();
    const headers = sanitizeHeaders(request.headers, environment.variables);
    const startedAt = performance.now();

    return this.http.request(request.method, resolvedUrl, {
      body: this.prepareBody(request, environment),
      headers: this.createHeaders(headers),
      observe: 'response',
      responseType: 'text'
    }).pipe(
      map((response) => this.buildResponseState(response, headers, resolvedUrl, performance.now() - startedAt)),
      catchError((error: HttpErrorResponse) =>
        of(this.buildErrorState(error, headers, resolvedUrl, performance.now() - startedAt))
      )
    );
  }

  private prepareBody(request: ApiRequestDraft, environment: EnvironmentPreset): unknown {
    if (request.method === 'GET') {
      return undefined;
    }

    const interpolatedBody = interpolateValue(request.body, environment.variables).trim();

    if (!interpolatedBody) {
      return undefined;
    }

    try {
      return JSON.parse(interpolatedBody);
    } catch {
      return interpolatedBody;
    }
  }

  private createHeaders(headers: HeaderEntry[]): HttpHeaders {
    return headers.reduce((httpHeaders, header) => httpHeaders.set(header.key, header.value), new HttpHeaders());
  }

  private buildResponseState(
    response: HttpResponse<string>,
    headers: HeaderEntry[],
    resolvedUrl: string,
    time: number
  ): ApiResponseState {
    const body = response.body ?? '';
    const formatted = this.formatBody(body);

    return {
      status: response.status,
      statusText: response.statusText || 'OK',
      time: Math.round(time),
      isJson: formatted.isJson,
      rawBody: body,
      prettyBody: formatted.pretty,
      headers,
      resolvedUrl
    };
  }

  private buildErrorState(
    error: HttpErrorResponse,
    headers: HeaderEntry[],
    resolvedUrl: string,
    time: number
  ): ApiResponseState {
    const rawBody = typeof error.error === 'string' ? error.error : JSON.stringify(error.error ?? {}, null, 2);
    const formatted = this.formatBody(rawBody);

    return {
      status: error.status || null,
      statusText: error.statusText || 'Request failed',
      time: Math.round(time),
      isJson: formatted.isJson,
      rawBody,
      prettyBody: formatted.pretty,
      headers,
      resolvedUrl,
      error: error.message
    };
  }

  private formatBody(body: string): { isJson: boolean; pretty: string } {
    const trimmed = body.trim();

    if (!trimmed) {
      return { isJson: false, pretty: '' };
    }

    try {
      return {
        isJson: true,
        pretty: JSON.stringify(JSON.parse(trimmed), null, 2)
      };
    } catch {
      return {
        isJson: false,
        pretty: body
      };
    }
  }
}
