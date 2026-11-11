import { beforeEach, describe, expect, it, vi } from 'vitest';
import { coursesRepository } from '../repositories/courses.repository.js';
import { coursesService } from './courses.service.js';

// Sustituye el módulo entero del repositorio por funciones mock: el servicio
// se prueba sin base de datos ni Express.
vi.mock('../repositories/courses.repository.js');

const course = (instructorId: number) => ({ id: 1, instructorId }) as Awaited<ReturnType<typeof coursesRepository.findById>>;

describe('coursesService.updateCourse', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('lanza 403 si el usuario no es el dueño ni admin, y no actualiza', async () => {
    vi.mocked(coursesRepository.findById).mockResolvedValue(course(99));

    await expect(
      coursesService.updateCourse(1, { id: 42, role: 'INSTRUCTOR' }, { title: 'Nuevo título' }),
    ).rejects.toMatchObject({ statusCode: 403 }); // toThrow(AppError) no distinguiría 403 de 404

    expect(coursesRepository.update).not.toHaveBeenCalled();
  });

  it('lanza 404 si el curso no existe', async () => {
    vi.mocked(coursesRepository.findById).mockResolvedValue(null);

    await expect(
      coursesService.updateCourse(1, { id: 42, role: 'INSTRUCTOR' }, { title: 'x' }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it('actualiza el curso cuando el usuario es el dueño', async () => {
    vi.mocked(coursesRepository.findById).mockResolvedValue(course(42));
    vi.mocked(coursesRepository.update).mockResolvedValue({ id: 1, title: 'Nuevo título' } as never);

    const result = await coursesService.updateCourse(1, { id: 42, role: 'INSTRUCTOR' }, { title: 'Nuevo título' });

    expect(result.title).toBe('Nuevo título');
    expect(coursesRepository.update).toHaveBeenCalledWith(1, { title: 'Nuevo título' });
  });

  it('permite actualizar a un ADMIN aunque no sea el dueño', async () => {
    vi.mocked(coursesRepository.findById).mockResolvedValue(course(99));
    vi.mocked(coursesRepository.update).mockResolvedValue({ id: 1 } as never);

    await coursesService.updateCourse(1, { id: 42, role: 'ADMIN' }, { title: 'x' });

    expect(coursesRepository.update).toHaveBeenCalledWith(1, { title: 'x' });
  });
});
