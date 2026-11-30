import logging

logger = logging.getLogger(__name__)


def create_indexes(database):
    """Create a minimal set of MongoDB indexes for the application.

    TODO: Review production query patterns and add more compound indexes as usage grows.
    """
    user_collection = database['users']
    user_collection.create_index('email', unique=True, sparse=True)
    user_collection.create_index('username', unique=True, sparse=True)

    resource_collection = database['legal_resources']
    resource_collection.create_index('slug', unique=True, sparse=True)

    notification_collection = database['notifications']
    notification_collection.create_index('user_id')

    logger.info('MongoDB indexes initialized.')
    return True
