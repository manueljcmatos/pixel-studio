/**
 * PaletteManager - Provides built-in color palettes and renders the palette UI.
 * Includes: Default (16-color), Pico-8, Gameboy, and Grayscale palettes.
 */
export class PaletteManager {
    constructor(app) {
        this.app = app;
        this.container = document.getElementById('palette');
        this.currentPalette = 'default';

        this.palettes = {
            default: [
                '#000000', '#1D2B53', '#7E2553', '#008751',
                '#AB5236', '#5F574F', '#C2C3C7', '#FFF1E8',
                '#FF004D', '#FFA300', '#FFEC27', '#00E436',
                '#29ADFF', '#83769C', '#FF77A8', '#FFCCAA'
            ],
            pico8: [
                '#000000', '#1D2B53', '#7E2553', '#008751',
                '#AB5236', '#5F574F', '#C2C3C7', '#FFF1E8',
                '#FF004D', '#FFA300', '#FFEC27', '#00E436',
                '#29ADFF', '#83769C', '#FF77A8', '#FFCCAA'
            ],
            gameboy: [
                '#0F380F', '#306230', '#8BAC0F', '#9BBC0F',
                '#0F380F', '#306230', '#8BAC0F', '#9BBC0F',
                '#0F380F', '#306230', '#8BAC0F', '#9BBC0F',
                '#0F380F', '#306230', '#8BAC0F', '#9BBC0F'
            ],
            grayscale: [
                '#000000', '#111111', '#222222', '#333333',
                '#444444', '#555555', '#666666', '#777777',
                '#888888', '#999999', '#AAAAAA', '#BBBBBB',
                '#CCCCCC', '#DDDDDD', '#EEEEEE', '#FFFFFF'
            ],
            endesga32: [
                '#BE4A2F', '#D77643', '#EAD4AA', '#E4A672',
                '#B86F50', '#733E39', '#3E2731', '#A22633',
                '#E43B44', '#F77622', '#FEAE34', '#FEE761',
                '#63C74D', '#3E8948', '#265C42', '#193C3E',
                '#124E89', '#0099DB', '#2CE8F5', '#FFFFFF',
                '#C0CBDC', '#8B9BB4', '#5A6988', '#3A4466',
                '#262B44', '#181425', '#FF0044', '#68386C',
                '#B55088', '#F6757A', '#E8B796', '#C28569'
            ]
        };

        this.buildPaletteSelector();
        this.renderPalette();
    }

    /**
     * Creates the palette selector dropdown above the color swatches.
     */
    buildPaletteSelector() {
        const wrapper = this.container.parentElement;

        const select = document.createElement('select');
        select.id = 'palette-select';
        select.style.cssText = `
            width: 100%;
            background: #1a1a2e;
            color: #eee;
            border: 1px solid #2a2a4a;
            padding: 4px 6px;
            border-radius: 4px;
            font-size: 12px;
            cursor: pointer;
            margin-bottom: 4px;
        `;

        const names = {
            default: 'Default (16)',
            pico8: 'PICO-8',
            gameboy: 'Gameboy',
            grayscale: 'Grayscale',
            endesga32: 'Endesga 32'
        };

        for (const [key, label] of Object.entries(names)) {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = label;
            if (key === this.currentPalette) option.selected = true;
            select.appendChild(option);
        }

        select.addEventListener('change', (e) => {
            this.currentPalette = e.target.value;
            this.renderPalette();
        });

        wrapper.insertBefore(select, this.container);
    }

    /**
     * Renders the color swatches for the current palette into the palette container.
     */
    renderPalette() {
        this.container.innerHTML = '';
        const colors = this.palettes[this.currentPalette] || this.palettes.default;

        // Adjust grid columns based on palette size
        if (colors.length > 16) {
            this.container.style.gridTemplateColumns = 'repeat(4, 1fr)';
        } else {
            this.container.style.gridTemplateColumns = 'repeat(4, 1fr)';
        }

        for (const color of colors) {
            const swatch = document.createElement('div');
            swatch.className = 'palette-color';
            swatch.style.backgroundColor = color;
            swatch.title = color;

            swatch.addEventListener('click', () => {
                this.app.currentColor = color;
                document.getElementById('color-picker').value = color;

                // Highlight selected swatch
                this.container.querySelectorAll('.palette-color').forEach(el => {
                    el.classList.remove('selected');
                });
                swatch.classList.add('selected');
            });

            this.container.appendChild(swatch);
        }
    }
}
