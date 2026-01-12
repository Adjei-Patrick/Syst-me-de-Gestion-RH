import { Request, Response, NextFunction } from 'express';
import evaluationService from '../services/evaluation.service';

export const createCampaign = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.id;
    const campaign = await evaluationService.createCampaign(req.body, userId);

    res.status(201).json({
      success: true,
      message: 'Campagne créée avec succès',
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
};

export const launchCampaign = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const campaign = await evaluationService.launchCampaign(id);

    res.json({
      success: true,
      message: 'Campagne lancée avec succès',
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
};

export const getActiveCampaigns = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const campaigns = await evaluationService.getActiveCampaigns();

    res.json({
      success: true,
      data: campaigns,
    });
  } catch (error) {
    next(error);
  }
};

export const getCampaignById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const campaign = await evaluationService.getCampaignById(id, userId);

    res.json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
};

export const submitEvaluation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.id;
    const evaluation = await evaluationService.submitEvaluation(req.body, userId);

    res.status(201).json({
      success: true,
      message: 'Évaluation soumise avec succès',
      data: evaluation,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyEvaluations = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.id;
    const evaluations = await evaluationService.getEmployeeEvaluations(userId);

    res.json({
      success: true,
      data: evaluations,
    });
  } catch (error) {
    next(error);
  }
};

export const getCampaignStats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const stats = await evaluationService.getCampaignStats(id);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const closeCampaign = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const campaign = await evaluationService.closeCampaign(id);

    res.json({
      success: true,
      message: 'Campagne clôturée avec succès',
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
};





