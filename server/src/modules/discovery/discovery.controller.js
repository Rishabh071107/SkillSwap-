import { sendSuccess } from '../../utils/response.js';
import { discoverPublicMembers } from './discovery.service.js';

export async function discoverMembers(req, res, next) {
  try {
    const { members, meta } = await discoverPublicMembers(req.query);
    return sendSuccess(res, { members }, meta);
  } catch (err) {
    return next(err);
  }
}
