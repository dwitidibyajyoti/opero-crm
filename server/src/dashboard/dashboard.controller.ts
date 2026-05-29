import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * GET /dashboard?from=ISO_DATE&to=ISO_DATE
   *
   * Returns all data required for the CRM dashboard in a single request.
   * `from` and `to` are optional ISO 8601 strings. When omitted, all-time
   * data is returned.
   */
  @Get()
  async getDashboard(
    @Req() req: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const userId: number = req.user.id;

    const [
      summary,
      monthlyDealGrowth,
      revenueGrowth,
      stageDistribution,
      recentActivities,
      recentClients,
      recentDeals,
      topDeals,
    ] = await Promise.all([
      this.dashboardService.getSummaryCards(userId, from, to),
      this.dashboardService.getMonthlyDealGrowth(userId, from, to),
      this.dashboardService.getRevenueGrowth(userId, from, to),
      this.dashboardService.getDealStageDistribution(userId, from, to),
      this.dashboardService.getRecentActivities(userId),
      this.dashboardService.getRecentClients(userId, from, to),
      this.dashboardService.getRecentDeals(userId, from, to),
      this.dashboardService.getTopDeals(userId, from, to),
    ]);

    return {
      summary,
      monthlyDealGrowth,
      revenueGrowth,
      stageDistribution,
      recentActivities,
      recentClients,
      recentDeals,
      topDeals,
    };
  }
}
