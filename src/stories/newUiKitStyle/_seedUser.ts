import { onBeforeUnmount } from 'vue'
import { ProjectInfo } from '../../@model/project'
import { UserInfo } from '../../@model/users'
import { useUserStore } from '../../stores/user'

const products = [
  { id: 0, name: 'demo' },
  { id: 1, name: 'neocore' },
  { id: 2, name: 'marbella' },
]

const projectInput = (id: number, publicName: string) => ({
  id,
  name: publicName.toLowerCase().replace(' ', '-'),
  publicName,
  alias: publicName.toLowerCase().replace(' ', '-'),
  users: [],
  websiteUrl: '',
  productId: 0,
})

/**
 * Seeds the shared user store for `ProductSelect` / `ProjectSelect` / `CustomMenu` (two or three products, three projects,
 * the user "John Doe") and restores it when the story unmounts. `selectedProductName` picks the active product.
 */
export const useSeededUser = (selectedProductName = 'demo') => {
  const userStore = useUserStore()

  const previous = {
    userInfo: userStore.userInfo,
    selectedProduct: userStore.selectedProduct,
    selectedProject: userStore.selectedProject,
    priorityProject: userStore.priorityProject,
  }

  userStore.userInfo = new UserInfo({
    id: 1,
    userName: 'John Doe',
    projects: [
      new ProjectInfo(projectInput(1, 'Casino Royale')),
      new ProjectInfo(projectInput(2, 'Lucky Spin')),
      new ProjectInfo(projectInput(3, 'Bet Arena')),
    ],
    products,
  } as ConstructorParameters<typeof UserInfo>[0])
  userStore.selectedProduct = products.find(({ name }) => name === selectedProductName) ?? products[0]
  userStore.selectedProject = null
  userStore.priorityProject = null

  onBeforeUnmount(() => userStore.$patch(previous))
}
