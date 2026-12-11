import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit'
import axios from 'axios'
import { catalogsApi } from '../../api/catalogsApi'
import { toErrorMessage } from '../../api/toErrorMessage'
import type { Catalogs } from '../../types/catalogs'
//import type { GownSpecCatalogs } from '../../types/orderGownSpec'
import type { FacultyMemberCatalog } from '../../types/orderFaculty'
//import type { BulkItemsCatalog } from '../../types/orderBulk'
import type { LoadStatus } from '../../types/common'
import type { RootState } from '../store'

interface CatalogsState {
  data: Catalogs
  loadStatus: LoadStatus
  error: string | null
}

const emptyCatalogs: Catalogs = {
  colors: [],
  fabricTypes: [],
  schools: [],
  tasselStyles: [],
  itemCategories: [],
  honorCordTypes: [],
  sizeRanges: [],
  tasselBands: [],
  fabricColors: [],
  hardwareOptions: [],
  tasselCharms: [],
  tasselTypes: [],
  fieldsOfStudy: [],
}

const initialState: CatalogsState = {
  data: emptyCatalogs,
  loadStatus: 'idle',
  error: null,
}

// Precarga todos los catálogos en paralelo (una sola vez por sesión)
export const fetchAllCatalogs = createAsyncThunk<
  Catalogs,
  void,
  { state: RootState; rejectValue: string }
>(
  'catalogs/fetchAll',
  async (_, { rejectWithValue, signal }) => {
    try {
      return await catalogsApi.getAll(signal)
    } catch (err) {
      if (axios.isCancel(err)) throw err
      return rejectWithValue(toErrorMessage(err, 'Error al cargar los catálogos'))
    }
  },
  {
    condition: (_, { getState }) => {
      const { loadStatus } = getState().catalogs
      return loadStatus === 'idle' || loadStatus === 'failed'
    },
  }
)

const catalogsSlice = createSlice({
  name: 'catalogs',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchAllCatalogs.pending, state => {
        state.loadStatus = 'loading'
        state.error = null
      })
      .addCase(fetchAllCatalogs.fulfilled, (state, action) => {
        state.loadStatus = 'succeeded'
        state.data = action.payload
      })
      .addCase(fetchAllCatalogs.rejected, (state, action) => {
        // Abortada: vuelve a 'idle' para que la siguiente carga no quede bloqueada por `condition`
        if (action.meta.aborted) {
          state.loadStatus = 'idle'
          return
        }
        state.loadStatus = 'failed'
        state.error = action.payload ?? 'Error al cargar los catálogos'
      })
  },
})

// --- Selectores ---
// Gown specs y bulk items usan las listas tal cual (misma referencia, sin recalcular)
//export const selectGownSpecsCatalog = (s: RootState): GownSpecCatalogs => s.catalogs.data
//export const selectBulkItemsCatalog = (s: RootState): BulkItemsCatalog => s.catalogs.data
// Faculty usa selects con { value, label }; memoizado para no remapear ~2k escuelas en cada render
export const selectFacultyCatalog = createSelector(
  [(s: RootState) => s.catalogs.data.schools, (s: RootState) => s.catalogs.data.fieldsOfStudy],
  (schools, fieldsOfStudy): FacultyMemberCatalog => ({
    schools: schools.map(school => ({ value: school.id, label: school.name })),
    fieldsOfStudy: fieldsOfStudy.map(field => ({ value: field.id, label: field.name })),
  })
)
// Step 1 guarda el nombre de la escuela (CreateOrderCommand.schoolName), no su id: una opción por nombre
// (hay escuelas distintas con el mismo nombre en otra ciudad)
export const selectSchoolNameOptions = createSelector(
  [(s: RootState) => s.catalogs.data.schools],
  (schools) => [...new Set(schools.map(school => school.name))].map(name => ({ value: name, label: name }))
)
export const selectCatalogsLoadStatus = (s: RootState) => s.catalogs.loadStatus
export const selectCatalogsError = (s: RootState) => s.catalogs.error

export default catalogsSlice.reducer
