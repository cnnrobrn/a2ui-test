/**
 * A2UI Web Renderer
 * Renders A2UI declarative JSON components to native HTML elements
 */

import { LitElement, html, css, TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

interface A2UIComponent {
  id: string;
  componentType: string;
  properties?: Record<string, unknown>;
  children?: string[];
}

interface A2UISurface {
  rootId: string;
}

interface A2UIDocument {
  catalogId: string;
  surfaces: Record<string, A2UISurface>;
  components: A2UIComponent[];
  dataModel?: Record<string, unknown>;
}

@customElement('a2ui-renderer')
export class A2UIRenderer extends LitElement {
  @property({ type: Object }) document: A2UIDocument | null = null;
  @state() private componentMap: Map<string, A2UIComponent> = new Map();

  static styles = css`
    :host {
      display: block;
    }
  `;

  updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has('document') && this.document) {
      this.componentMap = new Map(
        this.document.components.map(c => [c.id, c])
      );
    }
  }

  render() {
    if (!this.document) return html`<div>Loading...</div>`;

    const mainSurface = this.document.surfaces.main;
    if (!mainSurface) return html`<div>No main surface found</div>`;

    return this.renderComponent(mainSurface.rootId);
  }

  private renderComponent(id: string): TemplateResult {
    const component = this.componentMap.get(id);
    if (!component) return html``;

    const children = component.children?.map(childId =>
      this.renderComponent(childId)
    ) || [];

    switch (component.componentType) {
      case 'Column':
        return this.renderColumn(component, children);
      case 'Row':
        return this.renderRow(component, children);
      case 'Text':
        return this.renderText(component);
      case 'Button':
        return this.renderButton(component);
      case 'Card':
        return this.renderCard(component, children);
      case 'Icon':
        return this.renderIcon(component);
      case 'Image':
        return this.renderImage(component);
      default:
        return html`<div>${children}</div>`;
    }
  }

  private propsToStyle(props: Record<string, unknown> = {}): string {
    const styleProps = [
      'padding', 'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight',
      'backgroundColor', 'backgroundImage', 'color', 'gap', 'justifyContent',
      'alignItems', 'textAlign', 'maxWidth', 'width', 'height', 'borderRadius',
      'boxShadow', 'borderBottom', 'borderColor', 'position', 'top', 'zIndex',
      'fontWeight', 'fontStyle', 'lineHeight', 'flexWrap'
    ];

    return styleProps
      .filter(prop => props[prop] !== undefined)
      .map(prop => {
        const cssProp = prop.replace(/([A-Z])/g, '-$1').toLowerCase();
        return `${cssProp}: ${props[prop]}`;
      })
      .join('; ');
  }

  private renderColumn(component: A2UIComponent, children: TemplateResult[]): TemplateResult {
    const props = component.properties || {};
    const style = `display: flex; flex-direction: column; ${this.propsToStyle(props)}`;
    const id = props.id as string | undefined;

    return html`<div style="${style}" id="${id || ''}">${children}</div>`;
  }

  private renderRow(component: A2UIComponent, children: TemplateResult[]): TemplateResult {
    const props = component.properties || {};
    const style = `display: flex; flex-direction: row; align-items: center; ${this.propsToStyle(props)}`;

    return html`<div style="${style}">${children}</div>`;
  }

  private renderText(component: A2UIComponent): TemplateResult {
    const props = component.properties || {};
    const variant = props.variant as string || 'body1';
    const value = props.value as string || '';

    const variantStyles: Record<string, string> = {
      h1: 'font-size: 3.5rem; font-weight: 700; line-height: 1.2;',
      h2: 'font-size: 2.5rem; font-weight: 600; line-height: 1.3;',
      h3: 'font-size: 2rem; font-weight: 600; line-height: 1.3;',
      h4: 'font-size: 1.5rem; font-weight: 600; line-height: 1.4;',
      h5: 'font-size: 1.25rem; font-weight: 600; line-height: 1.4;',
      body1: 'font-size: 1.125rem; line-height: 1.6;',
      body2: 'font-size: 1rem; line-height: 1.6;',
      caption: 'font-size: 0.875rem; line-height: 1.5;',
    };

    const style = `${variantStyles[variant] || ''} ${this.propsToStyle(props)}`;

    if (variant.startsWith('h')) {
      return html`<${variant} style="${style}">${value}</${variant}>` as unknown as TemplateResult;
    }
    return html`<p style="${style}">${value}</p>`;
  }

  private renderButton(component: A2UIComponent): TemplateResult {
    const props = component.properties || {};
    const label = props.label as string || '';
    const variant = props.variant as string || 'primary';
    const href = props.href as string;
    const size = props.size as string || 'medium';

    const baseStyles = 'border: none; cursor: pointer; font-weight: 500; transition: all 0.2s; text-decoration: none; display: inline-block;';

    const sizeStyles: Record<string, string> = {
      small: 'padding: 8px 16px; font-size: 0.875rem;',
      medium: 'padding: 12px 24px; font-size: 1rem;',
      large: 'padding: 16px 32px; font-size: 1.125rem;',
    };

    const variantStyles: Record<string, string> = {
      primary: `background-color: ${props.backgroundColor || '#667eea'}; color: ${props.color || '#ffffff'}; border-radius: 8px;`,
      secondary: 'background-color: #f3f4f6; color: #1a1a2e; border-radius: 8px;',
      outline: `background-color: transparent; color: ${props.color || '#667eea'}; border: 2px solid ${props.borderColor || '#667eea'}; border-radius: 8px;`,
      text: `background-color: transparent; color: ${props.color || '#6b7280'};`,
      icon: `background-color: transparent; color: ${props.color || '#6b7280'}; padding: 8px;`,
    };

    const style = `${baseStyles} ${sizeStyles[size]} ${variantStyles[variant] || variantStyles.primary} ${this.propsToStyle(props)}`;

    if (href) {
      return html`<a href="${href}" style="${style}">${label}</a>`;
    }
    return html`<button style="${style}">${label}</button>`;
  }

  private renderCard(component: A2UIComponent, children: TemplateResult[]): TemplateResult {
    const props = component.properties || {};
    const style = `background-color: #ffffff; ${this.propsToStyle(props)}`;

    return html`<div style="${style}">${children}</div>`;
  }

  private renderIcon(component: A2UIComponent): TemplateResult {
    const props = component.properties || {};
    const name = props.name as string || 'star';
    const size = props.size as string || '24px';
    const color = props.color as string || '#667eea';

    // Using simple SVG icons
    const icons: Record<string, string> = {
      microphone: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
      search: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
      'chart-bar': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2"><rect x="3" y="12" width="4" height="9"/><rect x="10" y="8" width="4" height="13"/><rect x="17" y="4" width="4" height="17"/></svg>`,
      'lightning-bolt': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
      puzzle: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2"><path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.315 8.685a.98.98 0 0 1 .837-.276c.47.07.802.48.968.925a2.501 2.501 0 1 0 3.214-3.214c-.446-.166-.855-.497-.925-.968a.979.979 0 0 1 .276-.837l1.61-1.61a2.404 2.404 0 0 1 1.705-.707c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/></svg>`,
      'shield-check': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
    };

    return html`<span style="display: inline-block;">${icons[name] ? html`<span .innerHTML="${icons[name]}"></span>` : ''}</span>`;
  }

  private renderImage(component: A2UIComponent): TemplateResult {
    const props = component.properties || {};
    const src = props.src as string || '';
    const alt = props.alt as string || '';
    const height = props.height as string || 'auto';

    return html`<img src="${src}" alt="${alt}" style="height: ${height}; object-fit: contain;">`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'a2ui-renderer': A2UIRenderer;
  }
}
