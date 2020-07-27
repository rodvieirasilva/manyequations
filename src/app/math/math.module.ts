import { ModuleWithProviders, NgModule } from '@angular/core';
import { MathServiceImpl } from './math.service';
import { MathDirective } from './math.directive';

@NgModule({
  declarations: [MathDirective],
  exports: [MathDirective]
})
export class MathModule {
  constructor(mathService: MathServiceImpl) {
    console.log(`constructor module`);
    // see https://docs.mathjax.org/en/latest/advanced/dynamic.html
    const script = document.createElement('script') as HTMLScriptElement;
    script.type = 'text/javascript';
    script.id = 'MathJax-script';
    script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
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
        inlineMath: [['$', '$'], ['\\(', '\\)']]
      },
      svg: {
        fontCache: 'global'
      }
    };
    // window.MathJax = {
    //   startup: {
    //     typeset: false,
    //     pageReady: function() {
    //       window.hubReady.next();
    //       window.hubReady.complete();
    //     }
    //   },
    //   tex: {
    //     inlineMath: [["$", "$"]],
    //     displayMath: [["$$", "$$"]],
    //     autoload: {
    //       color: [],
    //       colorV2: ['color']
    //     },
    //     packages: {'[+]': ['noerrors']}
    //   },
    //   options: {
    //     ignoreHtmlClass: 'tex2jax_ignore',
    //     processHtmlClass: 'tex2jax_process'
    //   },
    //   loader: {
    //     load: ['input/asciimath', '[tex]/noerrors']
    //   }
    // };
    `;
    document.getElementsByTagName('head')[0].appendChild(config);
    document.getElementsByTagName('head')[0].appendChild(script);
  }


  public static forRoot(): ModuleWithProviders<MathModule> {
    console.log(`for root`);
    return {
      ngModule: MathModule,
      providers: [{ provide: MathServiceImpl, useClass: MathServiceImpl }]
    };
  }
}