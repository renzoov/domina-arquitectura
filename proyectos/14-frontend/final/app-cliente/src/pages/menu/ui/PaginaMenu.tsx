import { ListaDePlatos } from '@/widgets/lista-de-platos';

export const PaginaMenu = ({ restauranteId, categoria }: { restauranteId: string; categoria: string | null }) => <ListaDePlatos restauranteId={restauranteId} categoria={categoria} />;
