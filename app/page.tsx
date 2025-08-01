"use client"

import { useState, useEffect } from "react"
import { Search, Filter, Dumbbell, Target, Zap } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Image from "next/image"

const API_BASE_URL = "https://exercisedb.p.rapidapi.com"
const RAPIDAPI_KEY = "1c0a5237b1msh39ee394c73853b8p1a2b6cjsnd5e0840b6583"
const RAPIDAPI_HOST = "exercisedb.p.rapidapi.com"

interface Exercise {
  id: string
  name: string
  bodyPart: string
  equipment: string
  gifUrl: string
  target: string
  secondaryMuscles: string[]
  instructions: string[]
}

const apiRequest = async (endpoint: string) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "GET",
    headers: {
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": RAPIDAPI_HOST,
    },
  })

  if (!response.ok) {
    throw new Error("Failed to fetch data")
  }

  return response.json()
}

export default function ExerciseFinder() {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedBodyPart, setSelectedBodyPart] = useState("all")
  const [selectedEquipment, setSelectedEquipment] = useState("all")
  const [selectedTarget, setSelectedTarget] = useState("all")
  const [bodyParts, setBodyParts] = useState<string[]>([])
  const [equipment, setEquipment] = useState<string[]>([])
  const [targets, setTargets] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const exercisesPerPage = 12

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true)

        // Fetch exercises (limited to first 100 for performance)
        const exercisesData = await apiRequest("/exercises?limit=100")
        setExercises(exercisesData)
        setFilteredExercises(exercisesData)

        // Fetch filter options
        const [bodyPartsData, equipmentData, targetsData] = await Promise.all([
          apiRequest("/exercises/bodyPartList"),
          apiRequest("/exercises/equipmentList"),
          apiRequest("/exercises/targetList"),
        ])

        setBodyParts(bodyPartsData)
        setEquipment(equipmentData)
        setTargets(targetsData)
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchInitialData()
  }, [])

  useEffect(() => {
    let filtered = exercises

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (exercise) =>
          exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          exercise.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
          exercise.bodyPart.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Filter by body part
    if (selectedBodyPart !== "all") {
      filtered = filtered.filter((exercise) => exercise.bodyPart === selectedBodyPart)
    }

    // Filter by equipment
    if (selectedEquipment !== "all") {
      filtered = filtered.filter((exercise) => exercise.equipment === selectedEquipment)
    }

    // Filter by target muscle
    if (selectedTarget !== "all") {
      filtered = filtered.filter((exercise) => exercise.target === selectedTarget)
    }

    setFilteredExercises(filtered)
    setCurrentPage(1)
  }, [searchTerm, selectedBodyPart, selectedEquipment, selectedTarget, exercises])

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedBodyPart("all")
    setSelectedEquipment("all")
    setSelectedTarget("all")
  }

  // Pagination
  const indexOfLastExercise = currentPage * exercisesPerPage
  const indexOfFirstExercise = indexOfLastExercise - exercisesPerPage
  const currentExercises = filteredExercises.slice(indexOfFirstExercise, indexOfLastExercise)
  const totalPages = Math.ceil(filteredExercises.length / exercisesPerPage)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center">
        <div className="text-center">
          <Dumbbell className="w-12 h-12 animate-bounce mx-auto mb-4 text-red-600" />
          <p className="text-lg font-medium text-gray-700">Cargando ejercicios...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Dumbbell className="w-10 h-10 text-red-600" />
            <h1 className="text-4xl font-bold text-gray-900">Exercise Finder</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Descubre más de 1000 ejercicios con instrucciones detalladas, animaciones y filtros avanzados
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Buscar y Filtrar Ejercicios
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar ejercicios por nombre, músculo objetivo o parte del cuerpo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Parte del Cuerpo</label>
                <Select value={selectedBodyPart} onValueChange={setSelectedBodyPart}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar parte del cuerpo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las partes</SelectItem>
                    {bodyParts.map((part) => (
                      <SelectItem key={part} value={part}>
                        {part.charAt(0).toUpperCase() + part.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Equipamiento</label>
                <Select value={selectedEquipment} onValueChange={setSelectedEquipment}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar equipamiento" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todo el equipamiento</SelectItem>
                    {equipment.map((eq) => (
                      <SelectItem key={eq} value={eq}>
                        {eq.charAt(0).toUpperCase() + eq.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Músculo Objetivo</label>
                <Select value={selectedTarget} onValueChange={setSelectedTarget}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar músculo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los músculos</SelectItem>
                    {targets.map((target) => (
                      <SelectItem key={target} value={target}>
                        {target.charAt(0).toUpperCase() + target.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <Button variant="outline" onClick={clearFilters} className="flex items-center gap-2 bg-transparent">
                <Filter className="w-4 h-4" />
                Limpiar Filtros
              </Button>
              <p className="text-sm text-gray-600">{filteredExercises.length} ejercicios encontrados</p>
            </div>
          </CardContent>
        </Card>

        {/* Exercise Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          {currentExercises.map((exercise) => (
            <Card key={exercise.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-square relative bg-gray-100">
                <Image
                  src={exercise.gifUrl || "/placeholder.svg"}
                  alt={exercise.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg line-clamp-2">{exercise.name}</CardTitle>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="secondary" className="text-xs">
                    <Target className="w-3 h-3 mr-1" />
                    {exercise.target}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {exercise.bodyPart}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Zap className="w-4 h-4" />
                    <span className="capitalize">{exercise.equipment}</span>
                  </div>

                  {exercise.secondaryMuscles.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-700 mb-1">Músculos secundarios:</p>
                      <div className="flex flex-wrap gap-1">
                        {exercise.secondaryMuscles.slice(0, 2).map((muscle, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {muscle}
                          </Badge>
                        ))}
                        {exercise.secondaryMuscles.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{exercise.secondaryMuscles.length - 2}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  <Tabs defaultValue="instructions" className="w-full">
                    <TabsList className="grid w-full grid-cols-1">
                      <TabsTrigger value="instructions" className="text-xs">
                        Instrucciones
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="instructions" className="mt-2">
                      <div className="text-xs text-gray-600 space-y-1 max-h-20 overflow-y-auto">
                        {exercise.instructions.slice(0, 3).map((instruction, index) => (
                          <p key={index}>
                            {index + 1}. {instruction}
                          </p>
                        ))}
                        {exercise.instructions.length > 3 && (
                          <p className="text-red-600 font-medium">+{exercise.instructions.length - 3} pasos más...</p>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              Anterior
            </Button>

            <div className="flex gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNumber
                if (totalPages <= 5) {
                  pageNumber = i + 1
                } else if (currentPage <= 3) {
                  pageNumber = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNumber = totalPages - 4 + i
                } else {
                  pageNumber = currentPage - 2 + i
                }

                return (
                  <Button
                    key={pageNumber}
                    variant={currentPage === pageNumber ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNumber)}
                  >
                    {pageNumber}
                  </Button>
                )
              })}
            </div>

            <Button
              variant="outline"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Siguiente
            </Button>
          </div>
        )}

        {/* No results */}
        {filteredExercises.length === 0 && (
          <div className="text-center py-12">
            <Dumbbell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No se encontraron ejercicios</h3>
            <p className="text-gray-500 mb-4">Intenta ajustar tus filtros o términos de búsqueda</p>
            <Button onClick={clearFilters}>Limpiar todos los filtros</Button>
          </div>
        )}
      </div>
    </div>
  )
}
