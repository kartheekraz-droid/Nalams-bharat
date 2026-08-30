import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import type {
  ApprovalFile,
  CitizenParcel,
  DistrictPerformance,
  FieldTask,
  Landowner,
  PiaProject,
  StatePerformance,
} from '../data/mockData'

type LoadState<T> = { data: T; loading: boolean; error: string | null }

function useQuery<T>(load: () => Promise<T>, initial: T): LoadState<T> {
  const [data, setData] = useState<T>(initial)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    load()
      .then((result) => {
        if (active) setData(result)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load Supabase data')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return { data, loading, error }
}

function gradeFor(progress: number): 'A' | 'B' | 'C' | 'D' {
  if (progress >= 75) return 'A'
  if (progress >= 55) return 'B'
  if (progress >= 35) return 'C'
  return 'D'
}

function projectStatus(progress: number): 'On Track' | 'Delayed' | 'Critical' {
  if (progress >= 65) return 'On Track'
  if (progress >= 35) return 'Delayed'
  return 'Critical'
}

function landStatus(acquisitionStatus?: string, paymentStatus?: string): Landowner['status'] {
  if (acquisitionStatus === 'disputed' || acquisitionStatus === 'rejected') return 'Dispute Raised'
  if (paymentStatus === 'paid' || paymentStatus === 'released') return 'Payment Released'
  if (paymentStatus === 'approved' || acquisitionStatus === 'compensation') return 'Compensation Calculated'
  return 'Under Survey'
}

export function useStatePerformance() {
  return useQuery<StatePerformance[]>(async () => {
    const [{ data: projects, error: projectError }, { data: grievances, error: grievanceError }] = await Promise.all([
      supabase.from('projects').select('id,state,total_land,acquired_land,estimated_cost,status,progress'),
      supabase.from('grievances').select('id,status,parcel_id'),
    ])

    if (projectError) throw projectError
    if (grievanceError) throw grievanceError

    const grouped = new Map<string, StatePerformance & { totalCost: number; progressSum: number; count: number }>()

    for (const p of projects ?? []) {
      const state = p.state || 'Unknown'
      const current = grouped.get(state) ?? {
        state,
        integration: 'Connected' as const,
        activeProjects: 0,
        acresClearedQ3: 0,
        avgDays: 0,
        disputeRate: '0.0%',
        budgetUtilization: '0.0%',
        grade: 'D' as const,
        totalCost: 0,
        progressSum: 0,
        count: 0,
      }

      current.count += 1
      current.activeProjects += p.status === 'completed' ? 0 : 1
      current.acresClearedQ3 += Number(p.acquired_land ?? 0)
      current.totalCost += Number(p.estimated_cost ?? 0)
      current.progressSum += Number(p.progress ?? 0)
      grouped.set(state, current)
    }

    const totalOpenGrievances = (grievances ?? []).filter((g) => g.status !== 'resolved').length
    const totalProjects = Math.max((projects ?? []).length, 1)

    return Array.from(grouped.values()).map((row) => {
      const avgProgress = row.count ? row.progressSum / row.count : 0
      const estimatedAvgDays = Math.max(20, Math.round(100 - avgProgress * 0.65))
      const disputeRate = (totalOpenGrievances / totalProjects) * 100

      return {
        state: row.state,
        integration: row.integration,
        activeProjects: row.activeProjects,
        acresClearedQ3: Math.round(row.acresClearedQ3),
        avgDays: estimatedAvgDays,
        disputeRate: `${disputeRate.toFixed(1)}%`,
        budgetUtilization: `${Math.min(100, avgProgress).toFixed(1)}%`,
        grade: gradeFor(avgProgress),
      }
    })
  }, [])
}

export function useDistrictPerformance() {
  return useQuery<DistrictPerformance[]>(async () => {
    const { data: projects, error } = await supabase
      .from('projects')
      .select('district,acquired_land,status,progress')

    if (error) throw error

    const grouped = new Map<string, { active: number; land: number; progress: number; count: number }>()

    for (const p of projects ?? []) {
      const district = p.district || 'Unknown'
      const current = grouped.get(district) ?? { active: 0, land: 0, progress: 0, count: 0 }
      current.active += p.status === 'completed' ? 0 : 1
      current.land += Number(p.acquired_land ?? 0)
      current.progress += Number(p.progress ?? 0)
      current.count += 1
      grouped.set(district, current)
    }

    return Array.from(grouped.entries()).map(([district, row]) => {
      const avgProgress = row.count ? row.progress / row.count : 0
      return {
        district,
        activeProjects: row.active,
        acresClearedQ3: Math.round(row.land),
        avgDays: Math.max(20, Math.round(100 - avgProgress * 0.65)),
        disputeRate: `${Math.max(1, (100 - avgProgress) / 8).toFixed(1)}%`,
        budgetUtilization: `${Math.min(100, avgProgress).toFixed(1)}%`,
        grade: gradeFor(avgProgress),
      }
    })
  }, [])
}

export function usePiaProjects() {
  return useQuery<PiaProject[]>(async () => {
    const [{ data: projects, error: projectError }, { data: parcels, error: parcelError }] = await Promise.all([
      supabase.from('projects').select('id,project_name,district,progress'),
      supabase.from('parcels').select('id,project_id,status'),
    ])

    if (projectError) throw projectError
    if (parcelError) throw parcelError

    return (projects ?? []).map((project) => {
      const projectParcels = (parcels ?? []).filter((parcel) => parcel.project_id === project.id)
      const acquired = projectParcels.filter((parcel) => ['acquired', 'completed', 'possession'].includes(parcel.status)).length
      const count = projectParcels.length

      return {
        name: project.project_name,
        district: project.district,
        parcels: count,
        acquired,
        pending: Math.max(0, count - acquired),
        status: projectStatus(Number(project.progress ?? 0)),
      }
    })
  }, [])
}

export function useLandowners() {
  return useQuery<Landowner[]>(async () => {
    const [ownersResult, parcelsResult, projectsResult, casesResult, compensationResult] = await Promise.all([
      supabase.from('landowners').select('id,parcel_id,owner_name'),
      supabase.from('parcels').select('id,project_id,survey_no,village'),
      supabase.from('projects').select('id,project_name'),
      supabase.from('acquisition_cases').select('id,parcel_id,status,stage'),
      supabase.from('compensation').select('case_id,payment_status'),
    ])

    for (const result of [ownersResult, parcelsResult, projectsResult, casesResult, compensationResult]) {
      if (result.error) throw result.error
    }

    return (ownersResult.data ?? []).map((owner) => {
      const parcel = (parcelsResult.data ?? []).find((p) => p.id === owner.parcel_id)
      const project = (projectsResult.data ?? []).find((p) => p.id === parcel?.project_id)
      const acquisitionCase = (casesResult.data ?? []).find((c) => c.parcel_id === owner.parcel_id)
      const compensation = (compensationResult.data ?? []).find((c) => c.case_id === acquisitionCase?.id)

      return {
        name: owner.owner_name,
        village: parcel?.village ?? '—',
        surveyNo: parcel?.survey_no ?? '—',
        project: project?.project_name ?? '—',
        status: landStatus(acquisitionCase?.stage ?? acquisitionCase?.status, compensation?.payment_status),
      }
    })
  }, [])
}

export function useApprovalQueue() {
  return useQuery<ApprovalFile[]>(async () => {
    const [approvalsResult, casesResult, parcelsResult, projectsResult, ownersResult] = await Promise.all([
      supabase.from('approvals').select('id,case_id,approval_type,status,requested_at'),
      supabase.from('acquisition_cases').select('id,parcel_id,project_id,stage'),
      supabase.from('parcels').select('id,survey_no'),
      supabase.from('projects').select('id,project_name'),
      supabase.from('landowners').select('parcel_id,owner_name'),
    ])

    for (const result of [approvalsResult, casesResult, parcelsResult, projectsResult, ownersResult]) {
      if (result.error) throw result.error
    }

    const now = Date.now()

    return (approvalsResult.data ?? [])
      .filter((approval) => approval.status === 'pending')
      .map((approval) => {
        const acquisitionCase = (casesResult.data ?? []).find((c) => c.id === approval.case_id)
        const parcel = (parcelsResult.data ?? []).find((p) => p.id === acquisitionCase?.parcel_id)
        const project = (projectsResult.data ?? []).find((p) => p.id === acquisitionCase?.project_id)
        const owner = (ownersResult.data ?? []).find((o) => o.parcel_id === acquisitionCase?.parcel_id)
        const requested = approval.requested_at ? new Date(approval.requested_at).getTime() : now
        const daysPending = Math.max(0, Math.floor((now - requested) / 86_400_000))

        return {
          project: project?.project_name ?? '—',
          surveyNo: parcel?.survey_no ?? '—',
          owner: owner?.owner_name ?? '—',
          stage: approval.approval_type || acquisitionCase?.stage || 'Review',
          daysPending,
          riskScore: Math.min(10, Math.max(1, Math.ceil(daysPending / 3))),
        }
      })
  }, [])
}

export function useFieldQueue() {
  return useQuery<FieldTask[]>(async () => {
    const [tasksResult, parcelsResult, projectsResult] = await Promise.all([
      supabase.from('field_tasks').select('id,parcel_id,status'),
      supabase.from('parcels').select('id,project_id,survey_no,village'),
      supabase.from('projects').select('id,project_name'),
    ])

    for (const result of [tasksResult, parcelsResult, projectsResult]) {
      if (result.error) throw result.error
    }

    return (tasksResult.data ?? []).map((task) => {
      const parcel = (parcelsResult.data ?? []).find((p) => p.id === task.parcel_id)
      const project = (projectsResult.data ?? []).find((p) => p.id === parcel?.project_id)
      const status: FieldTask['status'] = task.status === 'escalated'
        ? 'Escalated'
        : task.status === 'completed' || task.status === 'visited'
          ? 'Visited — Awaiting Decision'
          : 'Pending Visit'

      return {
        surveyNo: parcel?.survey_no ?? '—',
        village: parcel?.village ?? '—',
        project: project?.project_name ?? '—',
        status,
      }
    })
  }, [])
}

export function useCitizenParcels() {
  return useQuery<CitizenParcel[]>(async () => {
    const [parcelsResult, projectsResult, casesResult, compensationResult] = await Promise.all([
      supabase.from('parcels').select('id,project_id,survey_no,village,status').limit(8),
      supabase.from('projects').select('id,project_name'),
      supabase.from('acquisition_cases').select('id,parcel_id,status,stage'),
      supabase.from('compensation').select('case_id,payment_status'),
    ])

    for (const result of [parcelsResult, projectsResult, casesResult, compensationResult]) {
      if (result.error) throw result.error
    }

    return (parcelsResult.data ?? []).map((parcel) => {
      const project = (projectsResult.data ?? []).find((p) => p.id === parcel.project_id)
      const acquisitionCase = (casesResult.data ?? []).find((c) => c.parcel_id === parcel.id)
      const compensation = (compensationResult.data ?? []).find((c) => c.case_id === acquisitionCase?.id)

      return {
        surveyNo: parcel.survey_no,
        village: parcel.village,
        project: project?.project_name ?? '—',
        status: landStatus(acquisitionCase?.stage ?? acquisitionCase?.status ?? parcel.status, compensation?.payment_status),
      }
    })
  }, [])
}
