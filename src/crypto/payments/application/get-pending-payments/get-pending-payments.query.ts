import { BlockchainNetwork } from 'src/shared/enums/blockchain-network.enum';

export class GetPendingPaymentsQuery {
  constructor(readonly network?: BlockchainNetwork) {}
}
