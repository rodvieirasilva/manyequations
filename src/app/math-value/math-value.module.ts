import { ModuleWithProviders, NgModule } from '@angular/core';
import { MathValueService } from './math-value.service';
import { MathValueDirective } from './math-value.directive';

@NgModule({
  declarations: [MathValueDirective],
  exports: [MathValueDirective]
})
export class MathValueModule {

  constructor(mathValueService: MathValueService) {
    // see https://docs.mathValuejax.org/en/latest/advanced/dynamic.html
    const script = document.createElement('script') as HTMLScriptElement;
    script.type = 'text/javascript';
    script.id = 'MathJax-script';
    script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-svg.js';
    script.async = true;

    const config = document.createElement('script') as HTMLScriptElement;
    config.text = `
    window.MathJax = {
      startup: {
        typeset: false,
        pageReady: function() {
          window.hubReady.next();
          window.hubReady.complete();
        }
      },
      tex: {
        //inlineMath: [['$', '$'], ['\\(', '\\)']]
      },
      svg: {
        fontCache: 'global'
      }
    };
    `;
    document.getElementsByTagName('head')[0].appendChild(config);
    document.getElementsByTagName('head')[0].appendChild(script);
  }


  public static forRoot(): ModuleWithProviders<MathValueModule> {
    return {
      ngModule: MathValueModule,
      providers: [{ provide: MathValueService, useClass: MathValueService }]
    };
  }
}
