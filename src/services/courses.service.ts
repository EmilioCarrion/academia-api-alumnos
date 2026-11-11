import { ForbiddenError, NotFoundError } from '../errors/app-error.js';
import type { AuthPayload } from '../middlewares/require-auth.js';
import { coursesRepository } from '../repositories/courses.repository.js';
import type { CreateCourseInput, ListCoursesQuery, UpdateCourseInput } from '../schemas/course.schema.js';

// Quién hace la petición (lo justo para decidir permisos)
export type Actor = { id: number; role: AuthPayload['role'] };

async function getOwnedCourse(courseId: number, actor: Actor) {
  const course = await coursesRepository.findById(courseId);
  if (!course) throw new NotFoundError('Course');

  const isOwner = course.instructorId === actor.id;
  const isAdmin = actor.role === 'ADMIN';
  if (!isOwner && !isAdmin) throw new ForbiddenError('You do not own this course');

  return course;
}

export const coursesService = {
  listCourses: ({ page, pageSize, categoryId }: ListCoursesQuery) =>
    coursesRepository.findMany({ skip: (page - 1) * pageSize, take: pageSize, categoryId }),

  searchCourses: (q: string) => coursesRepository.search(q),

  getCourse: async (id: number) => {
    const course = await coursesRepository.findById(id);
    if (!course) throw new NotFoundError('Course');
    return course;
  },

  createCourse: (data: CreateCourseInput) => coursesRepository.create(data),

  updateCourse: async (courseId: number, actor: Actor, data: UpdateCourseInput) => {
    await getOwnedCourse(courseId, actor);
    return coursesRepository.update(courseId, data);
  },

  deleteCourse: async (courseId: number, actor: Actor) => {
    await getOwnedCourse(courseId, actor);
    await coursesRepository.delete(courseId);
  },
};
