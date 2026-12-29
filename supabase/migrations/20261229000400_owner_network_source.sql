-- The networks stored so far were addresses of the host's edge servers, which visitors share.
-- The new name keeps the version of the site that reported them from adding more.
delete from portfolio_private.owner_networks;
alter function public.remember_owner_network(text) rename to add_owner_network;
