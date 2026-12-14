import { Controller } from '@nestjs/common';
import { ActivationService } from './activation.service.js';

@Controller('activation')
export class ActivationController {
  constructor(private readonly activationService: ActivationService) {}
}
