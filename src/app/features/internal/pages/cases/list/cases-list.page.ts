import { Component, OnInit, inject, signal } from '@angular/core'
import { RouterLink } from '@angular/router'
import { TableModule } from 'primeng/table'
import { CaseFileApi } from '../../../../../data-access/cases/case-file.api'
import { CaseFileSummary } from '../../../../../data-access/cases/case-file.model'
import { PageHeaderComponent } from '../../../../../shared/ui/page-header/page-header'
import { StatusChipComponent } from '../../../../../shared/ui/status-chip/status-chip'

@Component({
  selector: 'gedoc-cases-page',
  standalone: true,
  imports: [RouterLink, TableModule, PageHeaderComponent, StatusChipComponent],
  templateUrl: './cases-list.page.html',
  styleUrl: './cases-list.page.scss',
})
export class CasesPage implements OnInit {
  private readonly caseFileApi = inject(CaseFileApi)
  readonly cases = signal<CaseFileSummary[]>([])

  ngOnInit() {
    this.caseFileApi.list().subscribe({
      next: (cases) => this.cases.set(cases),
      error: () => this.cases.set([]),
    })
  }
}
